# 3-Sine Waveshaper Synth

An 8-voice **Cmajor** polyphonic synthesizer built around 3 pure sine oscillators feeding an editable 65-point **waveshaper / wavefolder**, 4 selectable filter topologies (**TPT**, **MS-20**, **Polivoks**, **Moog RK4**), dual ADSR envelopes, and a real-time **WebView UI** (`960×540`, resizable) with a live oscilloscope.

## Features

* **8-Voice 3-Sine Oscillator Bank:** Uses `std::midi::MPEConverter` and `std::voices::VoiceAllocator (8)` with three sine oscillators featuring independent pitch (`-24` to `+24 st`), level (`0–100%`), and fine detune on Osc 2 and Osc 3 (`-50` to `+50 ct`).
* **Editable Waveshaper & Wavefolder:**
  * **65-Point Transfer Curve (`shaperCurve`):** Draw directly on the canvas (`SHAPER` / `WAVEFOLD`) with `Drive` (`1.0–20.0`) and `Bias` (`-1.0` to `+1.0`) feeding a DC blocker.
  * **Shaper Mode (`0`):** Standard waveshaper transfer curve with `TANH`, `FOLD`, `CLIP`, and `LIN` presets.
  * **Wavefolder Mode (`1`):** Hard-sync phasor folding with `Sync` (`0.50x–8.00x`) and `Duty` (`5–95%`) skew controls, plus `SINE`, `LIN FOLD`, `WRAP`, and `STEP` presets.
* **4 Selectable Filter Topologies (`filterType`):**
  * **TPT (`0`):** 2-pole zero-delay feedback topology-preserving transform LPF.
  * **MS-20 (`1`):** Korg 35 LPF modeled after Faust's `vaeffects.lib`.
  * **Polivoks (`2`):** Nonlinear 2-pass secant solver with asymmetric saturation and drive-gated state leak modeled after `OnbetapFilter.hpp`.
  * **Moog RK4 (`3`):** 2x oversampled 4th-order Runge-Kutta Moog ladder model modeled after `RKSimulationModel.h`.
  * Shared controls: `Cutoff` (`20–18000 Hz`), `Reso` (`0–95%`), and bipolar `Env Amt` (`-8000` to `+8000 Hz`).
* **Dual Envelopes & Master Output:** Separate **Filter** (`fltAttack/Decay/Sustain/Release`) and **Amp** (`ampAttack/Decay/Sustain/Release`) ADSR envelopes, plus `Master` gain (`-36` to `+6 dB`).
* **Live Oscilloscope & Custom UI (`index.js`):**
  * Zero-crossing triggered 256-sample `scopeData` display (`SCOPE`).
  * **Top-Left:** 3 red oscillator level knobs with draggable pitch (`st`) and detune (`c`) readouts.
  * **Top-Center:** Tabbed horizontal bar sliders (`MAIN`, `FLT`, `AMP`) and filter topology switcher (`TPT`, `MS-20`, `POLIVOKS`, `MOOG RK4`).
  * **Bottom-Left:** Interactive 65-point curve editor, mode toggle (`SHAPER` / `FOLD`), preset buttons, and contextual `Sync` / `Duty` sliders.

## How to Use

1. **In a DAW:** Load the `.cmajorpatch` file inside the **Cmajor VST3/AU plugin** (or any Cmajor-compatible host).
2. **From the CLI:** Run `cmaj play <patch-name>.cmajorpatch` using the Cmajor command-line tools.
3. **Export as a native plugin or web bundle:**
   * VST3/AU/AAX via JUCE: `cmaj generate --target=juce <patch-name>.cmajorpatch`
   * CLAP: `cmaj generate --target=clap <patch-name>.cmajorpatch`
   * WebAudio HTML/JS/WASM: `cmaj generate --target=webaudio-html <patch-name>.cmajorpatch`

## Project Files

* `SineShaperSynth.cmajor` — Main graph (`SineShaperSynth`), `Voice`, `MasterOut`, and `Oscilloscope` processors
* `index.js` — Custom WebView UI
* `*.cmajorpatch` — Cmajor v1 patch manifest (`com.custom.three-sine-waveshaper`)

## Credits & Third-Party Licenses

Filter implementations adapted from:

* [grame-cncm/faustlibraries](https://github.com/grame-cncm/faustlibraries/tree/master) — Korg 35 LPF (`vaeffects.lib`), STK 4.3.0 License
* [gabriel-roth/RobotBoy](https://github.com/gabriel-roth/RobotBoy) — Polivoks VCF (`OnbetapFilter.hpp`)
* [ddiakopoulos/MoogLadders](https://github.com/ddiakopoulos/MoogLadders) — Moog Ladder RK4 (`RKSimulationModel.h`)

Original copyright and license notices for third-party code are preserved alongside this project.

## License

This combined project is licensed under **GPL-3.0** due to the inclusion of GPL-3.0 licensed code. See `LICENSE` for details (yet to be added). The adapted third-party portions remain subject to their respective original licenses (MIT / STK 4.3.0).