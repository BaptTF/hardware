#pragma once

#include <math.h>
#include <stddef.h>
#include <stdint.h>

namespace pond {
constexpr uint16_t missing = 0xffff;
constexpr size_t length = 12;

inline bool measurable(uint16_t mm) { return mm >= 30 && mm <= 4500; }

class Probe {
 public:
  bool feed(uint8_t byte) {
    if (count == 3 || (!used && byte != 0xff)) return false;
    frame[used++] = byte;
    if (used != 4) return false;
    const uint16_t mm = (frame[1] << 8) | frame[2];
    if (byte == uint8_t(0xff + frame[1] + frame[2]) && measurable(mm)) {
      used = 0;
      samples[count++] = mm;
      return count == 3;
    }
    size_t next = 1;
    while (next < 4 && frame[next] != 0xff) ++next;
    used = 4 - next;
    for (size_t i = 0; i < used; ++i) frame[i] = frame[next + i];
    return false;
  }

  uint16_t median() const {
    if (count != 3) return missing;
    const auto a = samples[0], b = samples[1], c = samples[2];
    if ((a <= b && b <= c) || (c <= b && b <= a)) return b;
    if ((b <= a && a <= c) || (c <= a && a <= b)) return a;
    return c;
  }

 private:
  uint8_t frame[4]{};
  uint16_t samples[3]{};
  size_t used = 0, count = 0;
};

inline uint8_t crc8(const uint8_t *p, size_t n) {
  uint8_t crc = 0;
  while (n--) {
    crc ^= *p++;
    for (int i = 0; i < 8; ++i)
      crc = (crc & 0x80) ? (crc << 1) ^ 0x07 : crc << 1;
  }
  return crc;
}

// Four AA cells behind a 1 M / 470 k divider. 1.5 V lithium cells start near 7.2 V.
inline uint16_t cells(uint32_t senseMv) {
  const uint32_t mv = senseMv * 147 / 47;
  return mv >= 3000 && mv <= 7400 ? mv : missing;
}

inline uint16_t axonBattery(uint32_t senseMv) {
  return senseMv >= 1550 && senseMv <= 2150 ? senseMv * 2 : missing;
}

// 4-20 mA probe: ADS1115 at 125 uV per step across 100 ohms.
inline uint16_t microamps(int32_t code) {
  return code <= 0 ? 0 : code >= 20000 ? 25000 : code * 5 / 4;
}

enum class Loop : uint8_t { absent, open, shorted, shifted, dry, wet };
inline Loop inspect(uint16_t ua, uint16_t zero) {
  if (ua == missing) return Loop::absent;
  if (ua < 3600) return Loop::open;
  if (ua > 21000) return Loop::shorted;
  if (ua + 100 < zero) return Loop::shifted;
  return ua < zero + 120 ? Loop::dry : Loop::wet;
}

struct Level {
  bool valid = false, dry = false;
  float cm = NAN, full = NAN;
};

inline Level fromEcho(uint16_t mm, float bottomMm, float overflowMm) {
  Level l;
  if (!(overflowMm > 30 && overflowMm < bottomMm && bottomMm <= 4500)) return l;
  l.full = (bottomMm - overflowMm) / 10;
  l.valid = measurable(mm) && mm <= bottomMm;
  if (l.valid) l.cm = (bottomMm - mm) / 10;
  return l;
}

// The diaphragm sits probeCm above the bottom: anything lower is only "dry".
inline Level fromLoop(uint16_t ua, uint16_t zero, float rangeMm, float probeCm, float fullCm) {
  Level l;
  if (!(probeCm > 0 && fullCm > probeCm && rangeMm > 0)) return l;
  const Loop state = inspect(ua, zero);
  l.full = fullCm;
  l.dry = state == Loop::dry;
  l.valid = l.dry || state == Loop::wet;
  if (state == Loop::wet) l.cm = probeCm + (float(ua) - zero) * rangeMm / 160000;
  return l;
}

struct Alarms {
  bool set = false, low = false, high = false, refill = false;
};

// In winter the pond is drained on purpose: water coming back is the fault.
inline Alarms check(const Level &l, float low, float high, float refill, bool winter) {
  Alarms a;
  if (!l.valid) return a;
  a.set = low > 0 && high > low && high <= l.full;
  a.low = a.set && !winter && (l.dry || l.cm <= low);
  a.high = a.set && !l.dry && l.cm >= high;
  a.refill = winter && refill > 0 && !l.dry && l.cm >= refill;
  return a;
}

enum Mode : uint8_t { radio = 1, bench = 2, field = 3, solar = 4, pressure = 5 };
struct Reading {
  Mode mode;
  uint16_t session, sequence, sample, battery;  // sample: mm, or uA in pressure mode

  bool inService() const { return mode == field || mode == solar || mode == pressure; }
  bool powered() const {
    if (battery == missing) return true;
    return mode == pressure ? battery >= 3000 && battery <= 7400
                            : inService() && battery >= 2500 && battery <= 4400;
  }
  bool plausible() const {
    return sample == missing ||
           (mode == pressure ? sample <= 25000 : mode != radio && measurable(sample));
  }

  void encode(uint8_t *p) const {
    p[0] = 'N';
    p[1] = 'B';
    p[2] = 0x10 | mode;
    size_t i = 3;
    const uint16_t fields[] = {session, sequence, sample, battery};
    for (auto value : fields) {
      p[i++] = value >> 8;
      p[i++] = value & 255;
    }
    p[11] = crc8(p, 11);
  }
};

struct Receiver {
  Reading last{};
  bool accept(const uint8_t *p, size_t n) {
    if (n != length || p[0] != 'N' || p[1] != 'B' || p[2] < 0x11 ||
        p[2] > 0x15 || crc8(p, 11) != p[11]) return false;
    auto word = [p](int i) -> uint16_t { return (p[i] << 8) | p[i + 1]; };
    Reading next{Mode(p[2] & 15), word(3), word(5), word(7), word(9)};
    if (!next.plausible()) return false;
    if (!next.powered()) return false;
    if (last.mode && last.session == next.session) {
      const uint16_t delta = next.sequence - last.sequence;
      if (!delta || delta >= 0x8000) return false;
    }
    last = next;
    return true;
  }
};

inline Receiver &receiver() {
  static Receiver instance;
  return instance;
}
}
