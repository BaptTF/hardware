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
  assert(rx.last.battery == 3720 && rx.last.sample == 550);
  assert(!rx.accept(p, length));
  ++v.sequence;
  v.sample = missing;
  v.encode(p);
  assert(rx.accept(p, length) && rx.last.sample == missing);
  --v.sequence;
  v.encode(p);
  assert(!rx.accept(p, length));
  ++v.session;
  v.encode(p);
  assert(rx.accept(p, length));
  v = {radio, 5, 1, 4501, missing};
  v.encode(p);
  assert(!rx.accept(p, length));
  v.sample = missing;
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

  // 4-20 mA probe: 2 m range, diaphragm 26 cm above the bottom, overflow at 95 cm
  assert(microamps(3200) == 4000 && microamps(16000) == 20000);
  assert(microamps(-5) == 0 && microamps(32767) == 25000);
  assert(inspect(missing, 4000) == Loop::absent && inspect(0, 4000) == Loop::open);
  assert(inspect(3850, 4000) == Loop::shifted && inspect(3950, 4000) == Loop::dry);
  assert(inspect(4119, 4000) == Loop::dry && inspect(4120, 4000) == Loop::wet);
  assert(inspect(21001, 4000) == Loop::shorted);
  Level full = fromLoop(4000 + 5520, 4000, 2000, 26, 95);
  assert(full.valid && fabsf(full.cm - 95) < .01f);
  Level dry = fromLoop(4010, 4000, 2000, 26, 95);
  assert(dry.valid && dry.dry && isnan(dry.cm));
  assert(!fromLoop(500, 4000, 2000, 26, 95).valid);
  assert(!fromLoop(8000, 4000, 2000, 0, 0).valid);
  Alarms a = check(dry, 35, 93, 40, false);
  assert(a.set && a.low && !a.high && !a.refill);
  assert(!check(dry, 0, 0, 40, false).set);
  a = check(dry, 35, 93, 40, true);
  assert(!a.low && !a.high && !a.refill);
  const Level back = fromLoop(4000 + 1200, 4000, 2000, 26, 95);
  assert(fabsf(back.cm - 41) < .01f);
  assert(check(back, 35, 93, 40, true).refill && !check(back, 35, 93, 40, false).refill);
  assert(check(full, 35, 93, 40, false).high);
  assert(!check(fromLoop(missing, 4000, 2000, 26, 95), 35, 93, 40, false).low);
  const Level echo = fromEcho(1110, 1610, 710);
  assert(echo.valid && fabsf(echo.cm - 50) < .01f && fabsf(echo.full - 90) < .01f);
  assert(!fromEcho(1700, 1610, 710).valid && !fromEcho(500, 0, 0).valid);
  v = {pressure, 7, 1, 9520, missing};
  v.encode(p);
  assert(p[2] == 0x15 && rx.accept(p, length) && rx.last.inService() && rx.last.sample == 9520);
  ++v.sequence;
  v.sample = 0;
  v.encode(p);
  assert(rx.accept(p, length) && rx.last.sample == 0);
  ++v.sequence;
  v.sample = 25001;
  v.encode(p);
  assert(!rx.accept(p, length));
  assert(cells(1920) == 6005 && cells(900) == missing && cells(2500) == missing);
  ++v.sequence;
  v.sample = 4000;
  v.battery = cells(1920);
  v.encode(p);
  assert(rx.accept(p, length) && rx.last.battery == 6005);
  ++v.sequence;
  v.battery = 7401;
  v.encode(p);
  assert(!rx.accept(p, length));
}
