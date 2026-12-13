#include "pond.h"
#include <cassert>

int main() {
  using namespace pond;
  assert(crc8(reinterpret_cast<const uint8_t *>("123456789"), 9) == 0xf4);
  Probe probe;
  const uint8_t stream[] = {1, 2, 0xff, 0, 10, 9, 0xff, 7, 161, 0,
                            0xff, 0xff, 7, 161, 167, 0xff, 0, 255, 254, 0xff, 17, 148, 164};
  for (size_t i = 0; i < sizeof stream; ++i) {
    assert(probe.median() == missing);
    assert(probe.feed(stream[i]) == (i + 1 == sizeof stream));
  }
  assert(probe.median() == 1953);
  Reading v{field, 12, 65535, 550, 3720};
  uint8_t p[length];
  v.encode(p);
  Receiver rx;
  assert(!rx.accept(p, 11));
  for (auto &byte : p) {
    byte ^= 1;
    assert(!rx.accept(p, length));
    byte ^= 1;
  }
  assert(rx.accept(p, length));
  assert(rx.last.battery == 3720 && rx.last.distance == 550);
  assert(!rx.accept(p, length));
  ++v.sequence;
  v.distance = missing;
  v.encode(p);
  assert(rx.accept(p, length) && rx.last.distance == missing);
  --v.sequence;
  v.encode(p);
  assert(!rx.accept(p, length));
  ++v.session;
  v.encode(p);
  assert(rx.accept(p, length));
  v = {radio, 5, 1, 4501, missing};
  v.encode(p);
  assert(!rx.accept(p, length));
  v.distance = missing;
  v.encode(p);
  assert(rx.accept(p, length));
  v = {solar, 6, 1, 550, missing};
  v.encode(p);
  assert(rx.accept(p, length) && rx.last.inService() && rx.last.battery == missing);
  assert(axonBattery(1900) == 3800);
  assert(axonBattery(0) == missing && axonBattery(2500) == missing);
  ++v.sequence;
  v.battery = axonBattery(2050);
  v.encode(p);
  assert(rx.accept(p, length) && rx.last.battery == 4100);
  ++v.sequence;
  v.battery = 5000;
  v.encode(p);
  assert(!rx.accept(p, length));
  v.mode = bench;
  v.battery = 3600;
  v.encode(p);
  assert(!rx.accept(p, length));
}
