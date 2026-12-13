#pragma once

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

inline uint16_t axonBattery(uint32_t senseMv) {
  return senseMv >= 1550 && senseMv <= 2150 ? senseMv * 2 : missing;
}

enum Mode : uint8_t { radio = 1, bench = 2, field = 3, solar = 4 };
struct Reading {
  Mode mode;
  uint16_t session, sequence, distance, battery;

  bool inService() const { return mode == field || mode == solar; }

  void encode(uint8_t *p) const {
    p[0] = 'N';
    p[1] = 'B';
    p[2] = 0x10 | mode;
    size_t i = 3;
    const uint16_t fields[] = {session, sequence, distance, battery};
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
        p[2] > 0x14 || crc8(p, 11) != p[11]) return false;
    auto word = [p](int i) -> uint16_t { return (p[i] << 8) | p[i + 1]; };
    Reading next{Mode(p[2] & 15), word(3), word(5), word(7), word(9)};
    if (next.distance != missing && (!measurable(next.distance) || next.mode == radio)) return false;
    if (next.battery != missing && (!next.inService() || next.battery < 2500 || next.battery > 4400)) return false;
    if (last.mode && last.session == next.session) {
      const uint16_t delta = next.sequence - last.sequence;
      if (!delta || delta >= 0x8000) return false;
    }
    last = next;
    return true;
  }
};
}
