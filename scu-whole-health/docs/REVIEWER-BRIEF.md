# Vicarious Massage Study: Reviewer Brief

*Prepared for the SCU Whole Health Council. Research preview, in development, not yet submitted for IRB review.*

## The question

Can watching a 10-minute film of SCU Ayurvedic massage reduce momentary anxiety more than a matched comparison film? And does a regular viewing habit over two weeks change anxiety symptoms?

**Hypotheses**
1. The massage film lowers momentary anxiety more than a matched comparison film (primary).
2. The effect is larger in people who feel ASMR tingles.
3. Among people with at least mild baseline anxiety, regular viewing is associated with a GAD-7 drop of 4 or more points by day 14 (exploratory).

## Measuring change in ten minutes

The GAD-7 asks about the past two weeks, so it cannot register a ten-minute change. The design uses each instrument on its own time scale:

| Measure | When | Role |
|---|---|---|
| GAD-7 (past two weeks) | Enrollment, day 14 | Baseline severity, safety routing, cumulative change (MCID about 4 points) |
| Anxiety VAS, 0–100, right now | Before and after every film | **Primary outcome**, validated against STAI-State and sensitive to change |
| Stress and relaxation VAS | Before and after every film | Secondary outcomes |
| ASMR tingles (none, some, strong) | After every film | Moderator |
| Pleasantness, interruptions, watch time | After every film | Engagement and data quality |
| Heart rate and HRV (RMSSD) | Lab phase | Physiological arousal |
| STAI-State (licensed) | Lab phase, optional | Validation of the in-app scale |

Sliders start empty to avoid anchoring, numbers stay hidden while rating, and the same scales run in the same order before and after.

## Design

- **Randomized within-person crossover**: massage film vs. a matched comparison film (same room, practitioner, light, sound approach and length, no touch), at least 24 hours apart, order randomized.
- **Analysis**: linear mixed model of change in anxiety with condition, period and sequence; random participant intercept; tingles and baseline GAD-7 as moderators.
- **Sample size (planning estimate)**: about 52 completers detect d_z = 0.4 at 80% power (two-sided α = .05); enroll about 65.
- **Phases**: 0 prototype (now) → 1 IRB and online pilot → 2 on-campus lab with HRV and STAI-S → 3 waiting rooms and public release if effective.

## Safety, ethics and data

- Adults 18+, not in crisis; versioned consent; stop anytime.
- GAD-7 ≥ 10: suggest a clinician. GAD-7 ≥ 15: supportive resources (988, SCU Health) before continuing. The GAD-7 does not screen suicide risk, so crisis lines stay visible throughout.
- "I'm feeling uncomfortable" button pauses the film and offers breathing or stopping.
- Data stays on the device by default. Collection requires two keys (app setting plus server variables carrying the IRB protocol). Random on-device code, times rounded to the hour, aggregates suppressed below 10 participants, token-protected export, participant-initiated withdrawal.

## Film production spec

10:00 continuous abhyanga; slow strokes around 3 cm/s (C-tactile optimal range 1–10 cm/s); close framing on hands, oil and skin; binaural natural sound, no music; warm, steady light with no cuts; captions or audio description; signed releases; a matched no-touch comparison film.

## Evidence

- Single massage sessions reduce state anxiety, blood pressure and heart rate; multi-session courses show the largest effects on trait anxiety and depression; cortisol does not change reliably (Moyer et al., 2004; Moyer et al., 2011).
- One hour of abhyanga reduced reported stress and heart rate in a 20-person pilot (Basler, 2011).
- Watching CT-optimal stroking engages the observer's posterior insula much like felt touch (Löken et al., 2009; Morrison et al., 2011).
- ASMR videos lower heart rate and raise positive affect in people who experience ASMR (Poerio et al., 2018); state anxiety falls in ASMR responders (Eid et al., 2022).
- Daily pre/post state anxiety with trait anxiety unchanged in a month-long breathing trial (Balban et al., 2023); routine 0–10 pre/post massage ratings at Memorial Sloan Kettering (Cassileth & Vickers, 2004).

## References

- Abend R, et al. Reliability, validity and sensitivity of a computerized visual analog scale measuring state anxiety. J Behav Ther Exp Psychiatry. 2014;45(4):447–453.
- Balban MY, Neri E, Kogon MM, et al. Brief structured respiration practices enhance mood and reduce physiological arousal. Cell Rep Med. 2023;4(1):100895.
- Basler AJ. Pilot study investigating the effects of Ayurvedic Abhyanga massage on subjective stress experience. J Altern Complement Med. 2011;17(5):435–440.
- Cassileth BR, Vickers AJ. Massage therapy for symptom control: outcome study at a major cancer center. J Pain Symptom Manage. 2004;28(3):244–249.
- Eid CM, Hamilton C, Greer JMH. Untangling the tingle. PLoS One. 2022;17(2):e0262668.
- Facco E, Stellini E, Bacci C, et al. Validation of visual analogue scale for anxiety (VAS-A) in preanesthesia evaluation. Minerva Anestesiol. 2013;79(12):1389–1395.
- Löken LS, Wessberg J, Morrison I, McGlone F, Olausson H. Coding of pleasant touch by unmyelinated afferents in humans. Nat Neurosci. 2009;12(5):547–548.
- Morrison I, Björnsdotter M, Olausson H. Vicarious responses to social touch in posterior insular cortex are tuned to pleasant caressing speeds. J Neurosci. 2011;31(26):9554–9562.
- Moyer CA, Rounds J, Hannum JW. A meta-analysis of massage therapy research. Psychol Bull. 2004;130(1):3–18.
- Moyer CA, Seefeldt L, Mann ES, Jackley LM. Does massage therapy reduce cortisol? J Bodyw Mov Ther. 2011;15(1):3–14.
- Poerio GL, Blakey E, Hostler TJ, Veltri T. More than a feeling. PLoS One. 2018;13(6):e0196645.
- Spitzer RL, Kroenke K, Williams JBW, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092–1097.
- Toussaint A, Hüsing P, Gumz A, et al. Sensitivity to change and minimal clinically important difference of the GAD-7. J Affect Disord. 2020;265:395–401.
