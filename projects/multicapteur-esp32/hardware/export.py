from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from xml.etree import ElementTree
from zipfile import ZipFile, ZIP_DEFLATED
import re
import sys

src = Path(__file__).resolve().parent
output = Path(sys.argv[1]).resolve()
output.mkdir(parents=True, exist_ok=True)


def kicad(*args):
    run(["kicad-cli", *args], cwd=src, check=True)


def check_wiring(xml):
    design = ElementTree.parse(xml)
    nets = {
        net.get("name").removeprefix("/"): {
            f"{n.get('ref')}.{n.get('pin')}" for n in net.findall("node")
        }
        for net in design.findall("nets/net")
        if not net.get("name").startswith("unconnected-")
    }
    expected = {
        "IN_5V": "J9.1 J4.1 J8.1 J10.1 U1.1 C1.1 J11.3",
        "ESP_5V": "J10.2 J1.19",
        "SENS_3V3": "U1.3 C2.1 C3.1 C4.1 C5.1 J11.1 J3.1 J5.1 J6.1 J7.1 R2.1 R3.1",
        "GND": "J1.14 J2.1 J2.7 J3.2 J3.6 J4.2 J5.2 J6.2 J7.2 J8.2 J9.2 J11.2 U1.2 C1.2 C2.2 C3.2 C4.2 C5.2 R1.2",
        "SCL_22": "J2.3 J5.3 J6.3 J7.3 R2.2",
        "SDA_21": "J2.6 J5.4 J6.4 J7.4 R3.2",
        "WS_25": "J1.9 J3.5",
        "SCK_32": "J1.7 J3.3",
        "SD_33": "J1.8 J3.4 R1.1",
        "LD_TX_16": "J2.12 J4.3",
        "LD_RX_17": "J2.11 J4.4",
        "PM_TX_27": "J1.11 J8.3",
        "PM_RX_14": "J1.12 J8.4",
    }
    for name in nets.keys() | expected.keys():
        if nets.get(name) != set(expected.get(name, "").split()):
            raise ValueError(f"{name}: {nets.get(name)} ≠ {expected.get(name)}")
    for file, pins in [
        (
            "multicapteur",
            dict(
                sda=21,
                scl=22,
                tx_pin=17,
                rx_pin=16,
                i2s_lrclk_pin=25,
                i2s_bclk_pin=32,
                i2s_din_pin=33,
            ),
        ),
        ("pms5003", dict(tx_pin=14, rx_pin=27)),
    ]:
        text = (src.parent / "firmware" / f"{file}.yaml").read_text()
        for key, number in pins.items():
            if re.findall(rf"^\s*{key}:\s*GPIO(\d+)\b", text, re.M) != [str(number)]:
                raise ValueError(f"{file}: vérifier {key} et le brochage MC-A")


def bundle(filename, files):
    with ZipFile(output / filename, "w", ZIP_DEFLATED) as archive:
        for file in files:
            archive.write(file, file.name)


with TemporaryDirectory() as work:
    temp = Path(work)
    fab = temp / "fab"
    fab.mkdir()
    sch = "MC-A.kicad_sch"
    pcb = "MC-A.kicad_pcb"
    kicad("sch", "erc", "--exit-code-violations", "-o", temp / "erc.rpt", sch)
    kicad(
        "pcb",
        "drc",
        "--refill-zones",
        "--schematic-parity",
        "--exit-code-violations",
        "-o",
        temp / "drc.rpt",
        pcb,
    )
    kicad(
        "sch", "export", "netlist", "--format", "kicadxml", "-o", temp / "nets.xml", sch
    )
    check_wiring(temp / "nets.xml")
    kicad("sch", "export", "pdf", "-o", output / "MC-A-schema.pdf", sch)
    kicad(
        "pcb",
        "export",
        "pdf",
        "--mode-single",
        "--black-and-white",
        "--layers",
        "F.Silkscreen,Edge.Cuts,F.Mask",
        "--scale",
        "1",
        "-o",
        output / "MC-A-gabarit.pdf",
        pcb,
    )
    kicad(
        "pcb",
        "export",
        "gerbers",
        "--check-zones",
        "--subtract-soldermask",
        "--layers",
        "F.Cu,B.Cu,F.Mask,B.Mask,F.Silkscreen,B.Silkscreen,Edge.Cuts",
        "-o",
        fab,
        pcb,
    )
    kicad("pcb", "export", "drill", "--excellon-separate-th", "-o", fab, pcb)
    files = sorted(f for f in fab.iterdir() if f.suffix != ".gbrjob")
    if len(files) != 9 or sum(f.suffix == ".drl" for f in files) != 2:
        raise ValueError(files)
    bundle("MC-A-gerbers-prototype.zip", files)
    bundle(
        "MC-A-sources.zip",
        [src / f"MC-A.{ext}" for ext in ("kicad_pro", "kicad_sch", "kicad_pcb", "csv")]
        + [src.parent / "enclosure" / "MC-A.scad"],
    )
    (output / "MC-A.csv").write_text("\ufeff" + (src / "MC-A.csv").read_text())
