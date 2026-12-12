width = 128;
depth = 90;
plate = 3;
boss = 7;
pilot = 2.5;
pcb_x = 22;
pcb_y = 3;
pack_x = -39;
pack_width = 40;
pack_length = 74;
strap = 10;
$fn = 48;

module base() {
    hull() for (i = [-1,1], j = [-1,1])
        translate([i*(width/2-5),j*(depth/2-5),0]) cylinder(r=5,h=plate);
    for (i = [-1,1], j = [-1,1]) {
        translate([pcb_x+i*31,pcb_y+j*28,plate-0.1]) cylinder(d=7,h=boss+0.1);
        translate([pack_x+i*12,j*(pack_length/2+1.6),plate+1.9])
            cube([12,2,4],center=true);
    }
}

difference() {
    base();
    for (i = [-1,1], j = [-1,1]) {
        translate([pcb_x+i*31,pcb_y+j*28,plate]) cylinder(d=pilot,h=boss+1);
        translate([pack_x+i*(pack_width/2+1.6),j*17,plate/2])
            cube([3,strap+2,plate+2],center=true);
        translate([i*54,j*39,-1]) hull()
            for (offset = [-2,2]) translate([offset,0,0]) cylinder(d=3.6,h=plate+2);
    }
}
