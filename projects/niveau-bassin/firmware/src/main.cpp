#include <Arduino.h>
#include <RadioLib.h>
#include <esp_sleep.h>
#include "../pond.h"

constexpr int vext = 36, adcGate = 37, adcPin = 1, sensorRx = 18;
constexpr int cs = 8, clk = 9, mosi = 10, miso = 11, resetPin = 12, busy = 13, irq = 14;
static_assert(POND_SF == 9 || POND_SF == 10, "SF9 or SF10");
#if defined(RADIO_ONLY)
constexpr auto mode = pond::radio;
#elif defined(FIELD)
constexpr auto mode = pond::field;
#elif defined(AXON)
constexpr auto mode = pond::solar;
#else
constexpr auto mode = pond::bench;
#endif
constexpr uint32_t period = mode == pond::field || mode == pond::solar ? 900 : 60;
RTC_DATA_ATTR uint16_t session, sequence;
SX1262 modem = new Module(cs, irq, resetPin, busy);

uint16_t readProbe() {
  pond::Probe sensor;
  digitalWrite(vext, LOW);
  Serial1.begin(9600, SERIAL_8N1, sensorRx, 17);
  const auto start = millis();
  while (millis() - start < 2500) {
    if (Serial1.available() && sensor.feed(Serial1.read())) break;
    delay(1);
  }
  Serial1.end();
  pinMode(sensorRx, INPUT);
  pinMode(17, INPUT);
  digitalWrite(vext, HIGH);
  return sensor.median();
}

uint32_t sampleSum(int pin) {
  delay(30);
  analogReadMilliVolts(pin);
  uint32_t sum = 0;
  for (int i = 0; i < 16; ++i) {
    sum += analogReadMilliVolts(pin);
    delay(2);
  }
  return sum;
}

uint16_t readBattery() {
  if (mode == pond::solar) {
#if defined(AXON_SENSE)
    return pond::axonBattery((sampleSum(4) + 8) / 16);
#else
    return pond::missing;
#endif
  }
  digitalWrite(adcGate, LOW);
  const uint32_t sum = sampleSum(adcPin);
  digitalWrite(adcGate, HIGH);
  const uint16_t mv = (sum * 49 + 80) / 160;
  return mv >= 2500 && mv <= 4400 ? mv : pond::missing;
}

void setup() {
  Serial.begin(115200);
  pinMode(vext, OUTPUT);
  digitalWrite(vext, HIGH);
  pinMode(adcGate, OUTPUT);
  digitalWrite(adcGate, HIGH);
  pinMode(35, OUTPUT);
  digitalWrite(35, LOW);
  if (esp_sleep_get_wakeup_cause() != ESP_SLEEP_WAKEUP_TIMER) {
    sequence = 0;
    session = uint16_t(esp_random());
  }
  SPI.begin(clk, miso, mosi, cs);
  int state = modem.begin(868.1, 125.0, POND_SF, 5, 0x12, 10, 8, 1.8);
  if (!state) state = modem.setDio2AsRfSwitch(true);
  if (!state) state = modem.setCRC(2);
  if (!state) {
    pond::Reading reading{mode, session, ++sequence, pond::missing, pond::missing};
    if (reading.inService()) reading.battery = readBattery();
    if (mode != pond::radio) reading.distance = readProbe();
    uint8_t packet[pond::length];
    reading.encode(packet);
    state = modem.transmit(packet, sizeof packet);
    Serial.printf("session=%u seq=%u mm=%u mV=%u tx=%d\n", session, sequence,
                  reading.distance, reading.battery, state);
  }
  if (state) Serial.printf("SX1262 error=%d\n", state);
  modem.sleep(false);
  Serial.flush();
  esp_sleep_enable_timer_wakeup(uint64_t(period) * 1000000);
  esp_deep_sleep_start();
}

void loop() {}
