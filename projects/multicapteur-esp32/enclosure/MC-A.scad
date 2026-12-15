part = "layout";
width = 200;
depth = 120;
height = 38;
wall = 2.4;
floor_h = 2;
lid_h = 2.2;
radius = 10;
play = 0.35;
pilot = 2.5;
pcb_y = -4;
mic = [-42, 42];
lux = [38, 42];
climate = [78, 21];
co2 = [78, -13];
radar = [30, -45];
pm = [-73, -8];
cord_x = -37;
$fn = 40;

module rounded(w, d, h, r) {
    hull() for (x = [-1,1], y = [-1,1])
        translate([x*(w/2-r),y*(d/2-r),0]) cylinder(h=h,r=r);
}

module corners() {
    for (x = [-1,1], y = [-1,1])
        translate([x*(width/2-9),y*(depth/2-9),0]) children();
}

module post(h) {
    translate([0,0,floor_h-0.1]) difference() {
        cylinder(h=h-floor_h+0.1,d=7);
        translate([0,0,0.1]) cylinder(h=h,d=pilot);
    }
}

module cradle(p, w, d, level) {
    for (s = [-1,1]) {
        translate([p.x+s*(w/2-1.25),p.y+1,level/2])
            cube([2.5,d-4,level],center=true);
        translate([p.x+s*(w/2+play+0.8),p.y+1,(level+2)/2])
            cube([1.6,d-4,level+2],center=true);
    }
}

module base() {
    difference() {
        rounded(width, depth, height, radius);
        translate([0,0,floor_h]) rounded(width-2*wall,depth-2*wall,height,radius-wall);
        for (i = [-5:5])
            translate([pm.x+i*3.6,-depth/2,14]) cube([2,10,19],center=true);
        for (i = [-9:9])
            translate([width/2,4+i*4,19]) cube([10,2,22],center=true);
        translate([cord_x,-depth/2,14]) rotate([90,0,0]) cylinder(h=12,d=6,center=true);
    }
    corners() post(height);
    for (x = [-44,44], y = [-26,26]) translate([x,pcb_y+y,0]) post(7);
    for (x = [-1,1])
        translate([cord_x+6*x,-48,5]) difference() {
            cube([4,6,10],center=true);
            translate([0,0,1]) cube([6,3,3],center=true);
        }
    cradle(pm,38,50,3);
    translate([-51,-15,10]) cube([1.6,84,20],center=true);
    translate([-51,-38,23]) cube([1.6,38,9],center=true);
    cradle(lux,16.2,18,31);
    translate([climate.x,climate.y,0]) rotate([0,0,-90]) cradle([0,0],14,12,22);
    translate([co2.x,co2.y,0]) rotate([0,0,-90]) cradle([0,0],22,19.4,20);
    translate([radar.x,radar.y,0]) rotate([0,0,180]) cradle([0,0],22,16,28);
    // Centre the jaws between the two rows of microphone solder pads.
    cradle([mic.x,mic.y-1],15.3,7,32);
}

module lid() {
    difference() {
        rounded(width,depth,lid_h,radius);
        corners() translate([0,0,-1]) cylinder(h=lid_h+2,d=3.4);
        translate([lux.x,lux.y-0.45,-1]) cylinder(h=lid_h+2,d=10);
        translate([mic.x,mic.y,-1]) {
            cylinder(h=lid_h+2,d=1.7);
            for (a = [0:60:300])
                rotate([0,0,a]) translate([2.5,0,0]) cylinder(h=lid_h+2,d=1.5);
        }
        for (side = [-1,1], i = [-8:8])
            translate([side*(side>0 ? 78 : 73),i*4,-1])
                rounded(29-max(0,abs(i)-5)*3,2.2,lid_h+2,1);
    }
}

if (part == "base" || part == "layout") base();
if (part == "lid") lid();
if (part == "layout") translate([0,depth+8,0]) lid();
