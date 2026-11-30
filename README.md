# btc-race-24h-20261130-0200 — Dip SMA-30 / SMA-120 Bot

[![make.fun · btc-race-24h-20261130-0200](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261130-0200/nahawannn/btc-race-24h-20261130/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261130-0200/nahawannn/btc-race-24h-20261130/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)

## Strategi

Bot long-only untuk CBBTC/USDC, satu posisi penuh ($1.000 paper) dalam satu waktu.

- **Entry (saat flat):** beli dengan seluruh cash bila `close < SMA-30 × (1 − 0,003)` DAN `SMA-30 > SMA-120`. SMA-N adalah rata-rata close N bar terakhir, terdefinisi bila sudah ada ≥ N bar.
- **Exit (saat pegang posisi):** jual seluruh qty bila nilai posisi ≥ cost × 1,008 (TP +0,8%) ATAU ≤ cost × 0,992 (SL −0,8%) ATAU sudah dipegang ≥ 60 bar (time stop; bar pembuka = bar pertama qty > 0 setelah flat).
- **Eksekusi:** `max_slippage_bps` 100. Deterministik — tanpa network, tanpa jam dinding, tanpa random. Rata-rata SMA boleh float; semua uang dan threshold dihitung dengan integer BigInt (nilai posisi = `qty × close / 10^7`).

Strategi ini hanya menangkap pantulan dari dip kecil di dalam tren naik (SMA-30 di atas SMA-120). Ia tidak trading saat tren turun atau sideways datar, dan tidak mengejar momentum — jadi di jendela race yang trennya berbeda, hasilnya bisa jauh dari hasil dev, termasuk negatif.

## Hasil dev-grade (lokal, `grade-local`, driver process)

| Metrik | Nilai |
|---|---|
| Net PnL | **+$21,36** (21.355.366 quote units) |
| Return | +2,1355% |
| Trades | 8 (4 buy + 4 sell = 4 round trip) |
| Win rate | 75% (3 dari 4 round trip untung) |
| Max drawdown | 0,837% |
| Fees | $3,26 |
| Guardrails | lolos (≥1 trade, drawdown ≤ 25%) |
| Dev gate | lolos (PnL > 0) |

Ekspektasi awal dari grid search adalah +$21,88 — hasil aktual **+$21,36, selisih −$0,52**. Parameter tidak di-tuning ulang setelah melihat hasil ini; angka di atas dilaporkan apa adanya. Dua run `grade-local` menghasilkan `action_log_sha256` dan `result_sha256` yang identik (deterministik).
