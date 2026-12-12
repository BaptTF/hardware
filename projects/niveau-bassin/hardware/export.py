from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from xml.etree import ElementTree
from zipfile import ZIP_DEFLATED, ZipFile

src = Path(__file__).resolve().parent
project = src.parent
out = project.parents[1] / "site/static/bassin"
out.mkdir(exist_ok=True)
pcb = "NB-A.kicad_pcb"
sch = "NB-A.kicad_sch"


def kicad(*args):
    run(["kicad-cli", *args], cwd=src, check=True)


def verify(netlist):
    actual = {
        net.get("name"): {f"{node.get('ref')}.{node.get('pin')}" for node in net}
        for net in ElementTree.parse(netlist).findall("nets/net")
        if not net.get("name").startswith("unconnected-")
    }
    expected = {
        "/VE_3V3": {"J1.1", "J3.1", "C1.1"},
        "/GND": {"J1.2", "J3.2", "C1.2"},
        "/A02_TX": {"J3.4", "R1.1"},
        "/UART_GPIO18": {"R1.2", "J2.9"},
    }
    if actual != expected:
        raise ValueError(actual)


with TemporaryDirectory() as work:
    temp = Path(work)
    fab = temp / "fab"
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
    verify(temp / "nets.xml")
    kicad("sch", "export", "pdf", "-o", out / "schema.pdf", sch)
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
        out / "gabarit.pdf",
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
    with ZipFile(out / "NB-A-gerbers.zip", "w", ZIP_DEFLATED) as archive:
        for file in layers:
            archive.write(file, file.name)
    run(
        ["openscad", "-o", temp / "platine.stl", project / "enclosure/platine.scad"],
        check=True,
    )
    with ZipFile(out / "NB-A-fabrication.zip", "w", ZIP_DEFLATED) as archive:
        for file in (pcb, sch, "NB-A.kicad_pro", "NB-A.csv"):
            archive.write(src / file, file)
        archive.write(project / "enclosure/platine.scad", "platine.scad")
        archive.write(temp / "platine.stl", "platine.stl")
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
    (out / "NB-A.csv").write_text("\ufeff" + (src / "NB-A.csv").read_text())
