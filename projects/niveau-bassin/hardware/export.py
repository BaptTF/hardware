from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from xml.etree import ElementTree
from zipfile import ZIP_DEFLATED, ZipFile

src = Path(__file__).resolve().parent
project = src.parent
out = project.parents[1] / "site/static/bassin"
out.mkdir(exist_ok=True)
boards = {
    "NB-A": {
        "/VE_3V3": {"J1.1", "J3.1", "C1.1"},
        "/GND": {"J1.2", "J3.2", "C1.2"},
        "/A02_TX": {"J3.4", "R1.1"},
        "/UART_GPIO18": {"R1.2", "J2.9"},
    },
    "NB-B": {
        "/VE_3V3": {"J1.1", "R3.1", "U2.1"},
        "/LED_A": {"R3.2", "K1.1"},
        "/3V3": {"U3.3", "C6.1", "J2.2", "K1.4"},
        "/SW_3V3": {"K1.3", "U1.2", "C1.1"},
        "/BAT_A": {"J4.1", "D3.2"},
        "/BAT_B": {"J4.3", "D4.2"},
        "/VBAT": {"D3.1", "D4.1", "U3.2", "C5.1", "R4.1"},
        "/BAT_GPIO2": {"J1.19", "R4.2", "R5.1", "C3.1"},
        "/LOOP_24V": {"U1.4", "C4.1", "R6.1"},
        "/PROBE_24V": {"R6.2", "D1.1", "J3.1"},
        "/LOOP_RET": {"J3.2", "R1.1", "R2.1", "D2.1"},
        "/SHUNT_IN": {"R2.2", "U2.7", "C2.1"},
        "/SCL_GPIO33": {"J1.6", "U2.3"},
        "/SDA_GPIO34": {"J1.7", "U2.4"},
        "/GND": {
            *("J1.2", "J2.3", "J3.3", "J4.2", "J4.4", "K1.2", "U1.1", "U1.3"),
            *("U2.2", "U2.5", "U2.8", "U2.9", "U2.10", "U3.1", "R1.2", "R5.2"),
            *("C1.2", "C2.2", "C3.2", "C4.2", "C5.2", "C6.2", "D1.2", "D2.2"),
        },
    },
}


def kicad(*args):
    run(["kicad-cli", *args], cwd=src, check=True)


def verify(netlist, expected):
    actual = {
        net.get("name"): {f"{node.get('ref')}.{node.get('pin')}" for node in net}
        for net in ElementTree.parse(netlist).findall("nets/net")
        if not net.get("name").startswith("unconnected-")
    }
    if actual != expected:
        raise ValueError(actual)


def export(name, temp):
    pcb, sch = f"{name}.kicad_pcb", f"{name}.kicad_sch"
    suffix = "" if name == "NB-A" else "-b"
    fab = temp / name
    fab.mkdir()
    kicad("sch", "erc", "--exit-code-violations", "-o", temp / "erc.rpt", sch)
    kicad(
        "pcb",
        "drc",
        "--schematic-parity",
        "--refill-zones",
        "--exit-code-violations",
        "-o",
        temp / "drc.rpt",
        pcb,
    )
    kicad(
        "sch", "export", "netlist", "--format", "kicadxml", "-o", temp / "nets.xml", sch
    )
    verify(temp / "nets.xml", boards[name])
    kicad("sch", "export", "pdf", "-o", out / f"schema{suffix}.pdf", sch)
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
        out / f"gabarit{suffix}.pdf",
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
    layers = sorted(f for f in fab.iterdir() if f.suffix != ".gbrjob")
    if len(layers) != 9 or sum(f.suffix == ".drl" for f in layers) != 2:
        raise ValueError(layers)
    with ZipFile(out / f"{name}-gerbers.zip", "w", ZIP_DEFLATED) as archive:
        for file in layers:
            archive.write(file, file.name)
    with ZipFile(out / f"{name}-fabrication.zip", "w", ZIP_DEFLATED) as archive:
        for file in (pcb, sch, f"{name}.kicad_pro", f"{name}.csv"):
            archive.write(src / file, file)
        archive.write(project / "enclosure/platine.scad", "platine.scad")
        archive.write(temp / "platine.stl", "platine.stl")
    (out / f"{name}.csv").write_text("\ufeff" + (src / f"{name}.csv").read_text())


with TemporaryDirectory() as work:
    temp = Path(work)
    run(
        ["openscad", "-o", temp / "platine.stl", project / "enclosure/platine.scad"],
        check=True,
    )
    for name in boards:
        export(name, temp)
    with ZipFile(out / "NB-A-firmware.zip", "w", ZIP_DEFLATED) as archive:
        for file in (
            "platformio.ini",
            "src/main.cpp",
            "test.cpp",
            "pond.h",
            "maison.yaml",
            "alerte.yaml",
            "secrets.yaml.example",
        ):
            archive.write(project / "firmware" / file, file)
