
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  // Captured before Supabase cleans the URL: a fresh login must never inherit old local data.
  const freshLogin = /access_token|code=/.test(location.hash + location.search) ||
    sessionStorage.getItem('awi_oauth') === '1';
  sessionStorage.removeItem('awi_oauth');
  let firstAuthCheck = true;
  const LEGACY_KEY = 'itp_workouts_v1';
const LEGACY_DELETED_KEY = 'itp_deleted_workouts_v1';

let currentStorageUserId = null;

function getWorkoutStorageKey() {
  return currentStorageUserId
    ? `itp_workouts_v1_${currentStorageUserId}`
    : LEGACY_KEY;
}

function getDeletedStorageKey() {
  return currentStorageUserId
    ? `itp_deleted_workouts_v1_${currentStorageUserId}`
    : LEGACY_DELETED_KEY;
}

  const REDIRECT_URL =
    'https://yff268280-alt.github.io/Ascend-with-Iron-/';

  function makeId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'workout_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
  }

  function readWorkouts() {
    try {
      const saved = JSON.parse(localStorage.getItem(getWorkoutStorageKey()) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  function readDeletedIds() {
    try {
      const saved = JSON.parse(localStorage.getItem(getDeletedStorageKey()) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      return [];
    }
  }

  let workouts = [];
  let deletedIds = [];
  let syncAgain = false;

  function switchUser(userId, mayMigrate) {
    if (userId !== currentStorageUserId) {
      currentStorageUserId = userId;
      syncPromise = null;
      playerProfile = null;
      workouts = userId ? readWorkouts() : [];
      deletedIds = userId ? readDeletedIds() : [];
    }
    if (userId && mayMigrate && localStorage.getItem(getWorkoutStorageKey()) === null) {
      try {
        const old = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]');
        workouts = old.map(w => ({ ...w, local_id: w.local_id || makeId(), pending: true }));
        if (saveWorkouts()) localStorage.removeItem(LEGACY_KEY);
      } catch (error) { console.error(error); }
    }
    render();
  }
  let supabase = null;
  let syncPromise = null;
  let playerProfile = null;

  const cfg = window.IRON_TRACK_CONFIG || {};

  const configured =
    typeof cfg.supabaseUrl === 'string' &&
    cfg.supabaseUrl.startsWith('https://') &&
    typeof cfg.supabasePublishableKey === 'string' &&
    cfg.supabasePublishableKey.startsWith('sb_publishable_');

  if (configured && window.supabase) {
    try {
      supabase = window.supabase.createClient(
        cfg.supabaseUrl,
        cfg.supabasePublishableKey
      );
    } catch (error) {
      console.error('Supabase initialization failed:', error);
    }
  }

  // RANK SYSTEM

  function rankFor(points) {
    const p = Number(points) || 0;

    if (p >= 650) return 'LEGEND';
    if (p >= 450) return 'TITAN';
    if (p >= 300) return 'DIAMOND';
    if (p >= 180) return 'PLATINUM';
    if (p >= 100) return 'GOLD';
    if (p >= 50) return 'STEEL';
    if (p >= 20) return 'IRON';

    return 'ROOKIE';
  }

  // HELPERS

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[c]);
  }

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  function msg(message) {
    setText('message', message);
    setText('settingsMessage', message);
    setText('profileMessage', message);
  }

  function saveWorkouts() {
    if (!currentStorageUserId) return false;
    try {
      localStorage.setItem(getWorkoutStorageKey(), JSON.stringify(workouts));
      return true;
    } catch (error) {
      console.error(error);
      msg('Could not save workouts locally.');
      return false;
    }
  }

  function saveDeletedIds() {
    try {
      localStorage.setItem(getDeletedStorageKey(), JSON.stringify(deletedIds));
    } catch (error) {
      console.error(error);
    }
  }

  function prepareLocalWorkouts() {
    let changed = false;

    workouts = workouts.map((workout) => {
      if (workout.local_id) return workout;

      changed = true;

      return {
        ...workout,
        local_id: makeId()
      };
    });

    if (changed) saveWorkouts();
  }

  async function getSession() {
    if (!supabase) return null;

    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    return data.session;
  }

  // WEEKLY PROFILE CHANGE COUNTER

  function getCurrentWeekStart() {
    const now = new Date();
    const day = now.getDay();
    const difference = day === 0 ? 6 : day - 1;

    now.setDate(now.getDate() - difference);
    now.setHours(0, 0, 0, 0);

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const date = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${date}`;
  }

  function getNextMonday() {
    const now = new Date();
    const day = now.getDay();
    const daysUntilMonday = day === 0 ? 1 : 8 - day;

    now.setDate(now.getDate() + daysUntilMonday);
    now.setHours(0, 0, 0, 0);

    return now.toLocaleDateString();
  }

  function updateProfileCounter() {
    if (!playerProfile) return;

    const currentWeek = getCurrentWeekStart();

    const used = playerProfile.profile_change_week === currentWeek
      ? Number(playerProfile.profile_changes_used) || 0
      : 0;

    const remaining = Math.max(0, 2 - used);

    setText('profileChangesRemaining', `${remaining} / 2`);
    setText('profileChangesReset', `Resets on ${getNextMonday()}`);
  }

  // AUTH NAVIGATION

  function updateNavigation(signedIn) {
    document.querySelectorAll('.guest-only').forEach((element) => {
      element.classList.toggle('hidden', signedIn);
    });

    document.querySelectorAll('.signed-in-only').forEach((element) => {
      element.classList.toggle('hidden', !signedIn);
    });

    if ($('account')) {
      $('account').classList.toggle('hidden', signedIn);
    }

    if (signedIn) {
      const activePanel = document.querySelector('.panel:not(.hidden)');

      if (!activePanel || activePanel.id === 'account') {
        showTab('dashboard');
      }
    } else {
      showTab('account');
    }
  }

  function showTab(tabName, clickedButton) {
    document.body.dataset.tab = tabName;
    const sessionRequired = [
  'dashboard',
  'workouts',
  'leaderboard',
  'analytics',
  'profile',
  'settings'
];

    const accountPanel = $('account');

    if (sessionRequired.includes(tabName) && accountPanel &&
        !accountPanel.classList.contains('hidden')) {
      return;
    }

    document.querySelectorAll('.tab').forEach((button) => {
      button.classList.toggle(
        'active',
        button === clickedButton || button.dataset.tab === tabName
      );
    });

    document.querySelectorAll('.panel').forEach((panel) => {
      panel.classList.add('hidden');
    });

    const panel = $(tabName);

    if (panel) panel.classList.remove('hidden');

if (tabName === 'leaderboard') loadBoard();
if (tabName === 'profile') loadPlayerStats();
if (tabName === 'settings') loadPlayerStats();

if (tabName === 'analytics') {
  renderAnalytics();

  loadPlayerStats().then(() => {
    loadWeightHistory();
  });
}
  }

  document.querySelectorAll('.tab').forEach((button) => {
    button.addEventListener('click', () => {
      showTab(button.dataset.tab, button);
    });
  });

  // RENDER WORKOUT HISTORY

    function renderHistory() {
    const history = $('workoutHistory');

    if (!history) return;

    if (!workouts.length) {
      history.className = 'empty';
      history.textContent = 'No workouts logged yet.';
      return;
    }

    history.className = '';

    const allIds = new Set(
      workouts.map(w => w.local_id)
    );

    // Keep original exercises as the main cards.
    const mainWorkouts = workouts.filter(workout =>
      !workout.parent_local_id ||
      !allIds.has(workout.parent_local_id)
    );

    history.innerHTML = mainWorkouts.map(main => {
      const performances = workouts
        .filter(workout =>
          workout.local_id === main.local_id ||
          workout.parent_local_id === main.local_id
        )
        .sort((a, b) =>
          new Date(b.date || 0) - new Date(a.date || 0)
        );

      return `
        <div class="workout-card" data-id="${esc(main.local_id)}">

          <div class="workout-info">
            <strong>${esc(main.exercise)}</strong>

            <div class="muted">
              ${performances.length} performance records
            </div>

            <div class="performance-history">
              ${performances.map(performance => `
                <div class="entry">
                  <div>
                    <strong>
                      ${Number(performance.weight) || 0} kg ×
                      ${Number(performance.reps) || 0} reps
                    </strong>

                    <small class="muted">
                      ${performance.date
                        ? new Date(performance.date).toLocaleDateString()
                        : ''}
                    </small>
                  </div>

                  <div class="workout-actions">
                    <button
                      type="button"
                      class="secondary"
                      data-action="edit"
                      data-id="${esc(performance.local_id)}">
                      Edit
                    </button>

                    <button
                      type="button"
                      class="secondary"
                      data-action="delete"
                      data-id="${esc(performance.local_id)}">
                      Delete
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="workout-actions">
            <button
              type="button"
              class="secondary"
              data-action="log"
              data-id="${esc(main.local_id)}">
              + Log New Performance
            </button>
          </div>

        </div>
      `;
    }).join('');
    }


function render() {
  setText('count', workouts.length);
  setText('profileWorkouts', workouts.length);

  const recent = $('recent');

  if (recent) {
    recent.innerHTML = workouts.length
      ? workouts.slice(0, 5).map((workout) => `
          <div class="entry">
            <span>
              ${esc(workout.exercise)} ·
              ${Number(workout.weight) || 0} kg ×
              ${Number(workout.reps) || 0}
            </span>

            <span class="muted">
              ${workout.date
                ? new Date(workout.date).toLocaleDateString()
                : ''}
            </span>
          </div>
        `).join('')
      : 'No workouts logged yet.';
  }

  // ANALYTICS SUMMARY
  const exerciseNames = new Set();
  let totalVolume = 0;
  let personalRecords = 0;

  const bestLifts = new Map();

  const chronologicalWorkouts = [...workouts].sort((a, b) => {
    return new Date(a.date || 0) - new Date(b.date || 0);
  });

  chronologicalWorkouts.forEach((workout) => {
    const exercise = String(workout.exercise || '')
      .trim()
      .toLowerCase();

    if (!exercise) return;

    exerciseNames.add(exercise);

    const weight = Number(workout.weight) || 0;
    const reps = Number(workout.reps) || 0;

    totalVolume += weight * reps;

    if (weight <= 0 || reps <= 0) return;

    const estimatedStrength = weight * (1 + reps / 30);
    const previousBest = bestLifts.get(exercise) || 0;

    if (estimatedStrength > previousBest) {
      if (previousBest > 0) {
        personalRecords++;
      }

      bestLifts.set(exercise, estimatedStrength);
    }
  });

  setText('analyticsExercises', exerciseNames.size);
  setText('analyticsRecords', personalRecords);
  setText(
    'analyticsVolume',
    Math.round(totalVolume).toLocaleString()
  );

  renderHistory();
renderAnalytics();
}
  
const PRIMARY_MUSCLE_GROUP = {
  'incline chest fly': 'Chest',
  'pec deck': 'Chest',
  'chin-ups': 'Back',
  'chest supported row': 'Back',
  'arnold press': 'Shoulders',
  'upright row': 'Shoulders',
  'shrugs': 'Shoulders',
  'incline dumbbell curl': 'Biceps',
  'ez bar curl': 'Biceps',
  'triceps kickback': 'Triceps',
  'rope pushdown': 'Triceps',
  'hack squat': 'Quads',
  'front squat': 'Quads',
  'goblet squat': 'Quads',
  'seated calf raise': 'Calves',
  'plank': 'Core',
  'crunches': 'Core',
  'hanging leg raise': 'Core',
  'cable crunch': 'Core',
  'russian twist': 'Core',
  'ab wheel rollout': 'Core',
  'bench press': 'Chest',
  'incline bench press': 'Chest',
  'decline bench press': 'Chest',
  'dumbbell bench press': 'Chest',
  'incline dumbbell press': 'Chest',
  'chest fly': 'Chest',
  'cable crossover': 'Chest',
  'chest press machine': 'Chest',
  'push-ups': 'Chest',
  'pull-ups': 'Back',
  'lat pulldown': 'Back',
  'barbell row': 'Back',
  'dumbbell row': 'Back',
  'seated cable row': 'Back',
  't-bar row': 'Back',
  'deadlift': 'Back',
  'straight arm pulldown': 'Back',
  'shoulder press': 'Shoulders',
  'dumbbell shoulder press': 'Shoulders',
  'military press': 'Shoulders',
  'lateral raise': 'Shoulders',
  'front raise': 'Shoulders',
  'rear delt fly': 'Shoulders',
  'face pull': 'Shoulders',
  'barbell curl': 'Biceps',
  'dumbbell curl': 'Biceps',
  'hammer curl': 'Biceps',
  'preacher curl': 'Biceps',
  'concentration curl': 'Biceps',
  'cable curl': 'Biceps',
  'triceps pushdown': 'Triceps',
  'overhead triceps extension': 'Triceps',
  'skull crushers': 'Triceps',
  'close grip bench press': 'Triceps',
  'dips': 'Triceps',
  'squat': 'Quads',
  'leg press': 'Quads',
  'leg extension': 'Quads',
  'lunges': 'Quads',
  'bulgarian split squat': 'Quads',
  'leg curl': 'Hamstrings',
  'romanian deadlift': 'Hamstrings',
  'calf raise': 'Calves',
  'hip thrust': 'Glutes'
};

function getPrimaryMuscleGroup(exercise) {
  const key = String(exercise || '').trim().toLowerCase();
  return PRIMARY_MUSCLE_GROUP[key] || 'Unclassified';
}


function renderMuscleAnalytics(periodWorkouts) {
  const chart = $('muscleVolumeChart');
  const breakdown = $('muscleVolumeBreakdown');
  const balanceChart = $('muscleBalanceChart');

  if (!chart || !breakdown) return;

  const totals = new Map();

  periodWorkouts.forEach((workout) => {
    const groupName = getPrimaryMuscleGroup(workout.exercise);
    const weight = Number(workout.weight) || 0;
    const reps = Number(workout.reps) || 0;
    const volume = weight * reps;

    const current = totals.get(groupName) || {
      volume: 0,
      records: 0
    };

    current.volume += volume;
    current.records += 1;

    totals.set(groupName, current);
  });

  const groups = [...totals.entries()]
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.volume - a.volume);

  const totalVolume = groups.reduce(
    (sum, group) => sum + group.volume,
    0
  );

  const classifiedGroups = groups.filter(
    group => group.name !== 'Unclassified'
  );

  const topGroup = classifiedGroups[0];

  setText('muscleGroupsTrained', classifiedGroups.length);
  setText(
    'muscleTotalVolume',
    Math.round(totalVolume).toLocaleString()
  );
  setText('topMuscleGroup', topGroup ? topGroup.name : '--');

  if (!groups.length || totalVolume <= 0) {
    chart.textContent =
      'No muscle volume data available for this period.';

    breakdown.textContent =
      'Log workouts to see your muscle-group breakdown.';

    breakdown.className = 'muscle-breakdown empty';

  } else {
    const maxVolume = Math.max(
      ...groups.map(group => group.volume),
      1
    );

    chart.innerHTML = groups.map(group => {
      const percent = (group.volume / totalVolume) * 100;
      const barWidth = (group.volume / maxVolume) * 100;

      return `
        <div class="muscle-volume-row">
          <div class="muscle-volume-heading">
            <strong>${esc(group.name)}</strong>
            <span>${Math.round(group.volume).toLocaleString()} kg·reps</span>
          </div>

          <div class="muscle-volume-track"
               role="img"
               aria-label="${esc(group.name)}: ${percent.toFixed(1)} percent of logged volume">
            <span style="width:${barWidth.toFixed(2)}%"></span>
          </div>

          <small class="muted">
            ${percent.toFixed(1)}% of volume · ${group.records} workout records
          </small>
        </div>
      `;
    }).join('');

    breakdown.className = 'muscle-breakdown';

    breakdown.innerHTML = groups.map(group => {
      const percent = (group.volume / totalVolume) * 100;

      return `
        <div class="entry">
          <span>
            <strong>${esc(group.name)}</strong>
            <small class="muted"> · ${group.records} records</small>
          </span>
          <strong>${percent.toFixed(1)}%</strong>
        </div>
      `;
    }).join('');
  }

  // MUSCLE BALANCE

  const pushGroups = ['Chest', 'Shoulders', 'Triceps'];
  const pullGroups = ['Back', 'Biceps'];
  const legsGroups = ['Quads', 'Hamstrings', 'Calves', 'Glutes'];

  const getGroupVolume = (names) => {
    return names.reduce((sum, name) => {
      const group = totals.get(name);
      return sum + (group ? group.volume : 0);
    }, 0);
  };

  const pushVolume = getGroupVolume(pushGroups);
  const pullVolume = getGroupVolume(pullGroups);
  const legsVolume = getGroupVolume(legsGroups);

  const balanceTotal = pushVolume + pullVolume + legsVolume;

  const pushPercent = balanceTotal > 0
    ? (pushVolume / balanceTotal) * 100
    : 0;

  const pullPercent = balanceTotal > 0
    ? (pullVolume / balanceTotal) * 100
    : 0;

  const legsPercent = balanceTotal > 0
    ? (legsVolume / balanceTotal) * 100
    : 0;

  setText('musclePushVolume', `${pushPercent.toFixed(1)}%`);
  setText('musclePullVolume', `${pullPercent.toFixed(1)}%`);
  setText('muscleLegsVolume', `${legsPercent.toFixed(1)}%`);

  if (!balanceChart) return;

  if (balanceTotal <= 0) {
    balanceChart.className = 'muscle-balance-chart empty';
    balanceChart.textContent =
      'Log classified exercises to see your Push, Pull and Legs distribution.';
    return;
  }

  const balanceGroups = [
    {
      name: 'Push',
      volume: pushVolume,
      percent: pushPercent
    },
    {
      name: 'Pull',
      volume: pullVolume,
      percent: pullPercent
    },
    {
      name: 'Legs',
      volume: legsVolume,
      percent: legsPercent
    }
  ];

  balanceChart.className = 'muscle-balance-chart';

  balanceChart.innerHTML = balanceGroups.map(group => `
    <div class="muscle-balance-row">

      <div class="muscle-volume-heading">
        <strong>${group.name}</strong>
        <span>${group.percent.toFixed(1)}%</span>
      </div>

      <div class="muscle-volume-track"
           role="img"
           aria-label="${group.name}: ${group.percent.toFixed(1)} percent">
        <span style="width:${group.percent.toFixed(2)}%"></span>
      </div>

      <small class="muted">
        ${Math.round(group.volume).toLocaleString()} kg·reps
      </small>

    </div>
  `).join('');
}


function renderAnalytics() {
  const validWorkouts = workouts
    .map((w) => ({
      exercise: String(w.exercise || '').trim(),
      weight: Number(w.weight) || 0,
      reps: Number(w.reps) || 0,
      date: new Date(w.date)
    }))
    .filter((w) =>
      w.exercise &&
      w.weight > 0 &&
      w.reps > 0 &&
      !isNaN(w.date.getTime())
    )
    .sort((a, b) => a.date - b.date);
  // ANALYTICS FILTERS

  const exerciseFilter = $('analyticsExerciseFilter');
  const periodFilter = $('analyticsPeriodFilter');

  if (exerciseFilter && !exerciseFilter.dataset.bound) {
    exerciseFilter.dataset.bound = 'true';
    exerciseFilter.addEventListener('change', renderAnalytics);
  }

  if (periodFilter && !periodFilter.dataset.bound) {
    periodFilter.dataset.bound = 'true';
    periodFilter.addEventListener('change', renderAnalytics);
  }

  if (exerciseFilter) {
    const selectedExercise = exerciseFilter.value;

    const exercises = [...new Map(
      validWorkouts.map(w => [
        w.exercise.toLowerCase(),
        w.exercise
      ])
    ).values()];

    exerciseFilter.innerHTML = `
      <option value="all">All Exercises</option>
      ${exercises.map(name => `
        <option value="${esc(name.toLowerCase())}">
          ${esc(name)}
        </option>
      `).join('')}
    `;

    exerciseFilter.value =
      exercises.some(name => name.toLowerCase() === selectedExercise)
        ? selectedExercise
        : 'all';
  }

  const selectedExercise = exerciseFilter?.value || 'all';
  const selectedPeriod = periodFilter?.value || '30';

  let periodWorkouts = [...validWorkouts];

  if (selectedPeriod !== 'all') {
    const days = Number(selectedPeriod);
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - days + 1);

    periodWorkouts = periodWorkouts.filter(
      w => w.date >= startDate
    );
  }

  // Muscle analytics follows the selected time period but always includes
  // every exercise, independently of the single-exercise strength filter.
  renderMuscleAnalytics(periodWorkouts);

  let filteredWorkouts = [...periodWorkouts];

  if (selectedExercise !== 'all') {
    filteredWorkouts = filteredWorkouts.filter(
      w => w.exercise.toLowerCase() === selectedExercise
    );
  }
  const groups = new Map();

  filteredWorkouts.forEach((w) => {
    const key = w.exercise.toLowerCase();

    if (!groups.has(key)) {
      groups.set(key, {
        name: w.exercise,
        records: [],
        best: 0
      });
    }

    const group = groups.get(key);
    const estimated = w.weight * (1 + w.reps / 30);

    group.records.push({
      date: w.date,
      estimated,
      volume: w.weight * w.reps
    });

    group.best = Math.max(group.best, estimated);
  });

  const records = [...groups.values()];
  const totalVolume = filteredWorkouts.reduce(
    (sum, w) => sum + w.weight * w.reps, 0
  );

  setText('fullAnalyticsExercises', groups.size);
  setText('fullAnalyticsRecords', records.length);
  setText('fullAnalyticsVolume', Math.round(totalVolume).toLocaleString());

  // PERSONAL RECORDS
  const prContainer = $('personalRecords');

  if (prContainer) {
    prContainer.innerHTML = records.length
      ? records.map((group) => `
          <div class="entry">
            <strong>${esc(group.name)}</strong>
            <span class="muted">
              Best estimated strength:
              ${group.best.toFixed(1)} kg
            </span>
          </div>
        `).join('')
      : 'No personal records yet.';
  }


  // STRENGTH CHART
  const strengthChart = $('strengthChart');

  if (strengthChart) {
    strengthChart.innerHTML = records.length
      ? records.map((group) => {
          const latest = group.records.slice(-8);
          const max = Math.max(...latest.map(r => r.estimated), 1);

          const points = latest.map((r, i) => {
            const x = latest.length === 1
              ? 300
              : 40 + i * (520 / (latest.length - 1));
            const y = 175 - (r.estimated / max) * 140;
            return `${x},${y}`;
          }).join(' ');

          return `
            <div class="analytics-group">
              <strong>${esc(group.name)}</strong>
              <svg viewBox="0 0 600 220"
                   width="100%"
                   role="img"
                   aria-label="Strength progress for ${esc(group.name)}">
                <line x1="40" y1="175" x2="560" y2="175"
                      stroke="#929ba7" stroke-width="1"/>
                <line x1="40" y1="25" x2="40" y2="175"
                      stroke="#929ba7" stroke-width="1"/>
                <polyline points="${points}"
                          fill="none"
                          stroke="#d6ff35"
                          stroke-width="4"
                          stroke-linecap="round"
                          stroke-linejoin="round"/>
                ${latest.map((r, i) => {
                  const x = latest.length === 1
                    ? 300
                    : 40 + i * (520 / (latest.length - 1));
                  const y = 175 - (r.estimated / max) * 140;
                  return `
                    <circle cx="${x}" cy="${y}" r="5"
                            fill="#d6ff35"/>
                  `;
                }).join('')}
                <text x="45" y="15" fill="#929ba7" font-size="22">
                  ${max.toFixed(1)} kg
                </text>
              </svg>
              <small class="muted">
                Latest: ${latest[latest.length - 1].estimated.toFixed(1)} kg
              </small>
            </div>
          `;
        }).join('')
      : 'No strength data available yet.';
  }

    // DYNAMIC VOLUME CHART

  const volumeChart = $('volumeChart');
  const today = new Date();
  const period = selectedPeriod;

    let buckets = [];
  let bucketMode = 'day';

  const addBucket = (start, end, label) => {
    buckets.push({ start, end, label });
  };

  if (period === '7' || period === '30') {
    const days = Number(period);

    for (let i = days - 1; i >= 0; i--) {
      const start = new Date(today);
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - i);

      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      addBucket(start, end,
        start.toLocaleDateString("en-GB", {
          day: 'numeric',
          month: 'short'
        })
      );
    }

  } else if (period === '90') {
    bucketMode = 'week';

    const startDate = new Date(today);
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - 89);

    for (let i = 0; i < 13; i++) {
      const start = new Date(startDate);
      start.setDate(start.getDate() + i * 7);

      const end = new Date(start);
      end.setDate(end.getDate() + 7);

      addBucket(start, end, `Week ${i + 1}`);
    }

  } else {
    bucketMode = 'month';

    const firstDate = filteredWorkouts.length
      ? filteredWorkouts.reduce(
          (min, w) => w.date < min ? w.date : min,
          filteredWorkouts[0].date
        )
      : today;

    const count = period === 'all'
      ? Math.min(12, Math.max(1,
          (today.getFullYear() - firstDate.getFullYear()) * 12 +
          today.getMonth() - firstDate.getMonth() + 1
        ))
      : 12;

    for (let i = count - 1; i >= 0; i--) {
      const start = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      );

      const end = new Date(
        start.getFullYear(),
        start.getMonth() + 1,
        1
      );

      addBucket(start, end,
        start.toLocaleDateString("en-GB", {
          month: 'short',
          year: '2-digit'
        })
      );
    }
  }

  buckets = buckets.map(bucket => {
    const volume = filteredWorkouts
      .filter(w => w.date >= bucket.start && w.date < bucket.end)
      .reduce((sum, w) => sum + w.weight * w.reps, 0);

    return { ...bucket, volume };
  });

  if (volumeChart) {
    const maxVolume = Math.max(
      ...buckets.map(b => b.volume),
      1
    );

    const chartWidth = 600;
    const chartHeight = 240;
    const left = 35;
    const right = 20;
    const top = 25;
    const bottom = 190;

    const slotWidth =
      (chartWidth - left - right) / buckets.length;

    const barWidth = Math.min(32, slotWidth * 0.6);

    volumeChart.innerHTML = `
      <svg viewBox="0 0 600 240"
           width="100%"
           role="img"
           aria-label="Training volume by ${bucketMode}">
        <line x1="${left}" y1="${bottom}"
              x2="${chartWidth - right}" y2="${bottom}"
              stroke="#929ba7" stroke-width="1"/>

        ${buckets.map((b, i) => {
          const height = b.volume > 0
            ? (b.volume / maxVolume) * (bottom - top)
            : 0;

          const x = left + i * slotWidth +
            (slotWidth - barWidth) / 2;

          const y = bottom - height;

          return `
            <rect x="${x}" y="${y}"
                  width="${barWidth}"
                  height="${height}"
                  rx="5"
                  fill="#d6ff35"/>

            <text x="${x + barWidth / 2}" y="215"
                  text-anchor="middle"
                  fill="#929ba7"
                  font-size="20">
              ${(buckets.length - 1 - i) % Math.ceil(buckets.length / 5) === 0 ? esc(b.label) : ''}
            </text>

            ${b.volume > 0 ? `
              <text x="${x + barWidth / 2}"
                    y="${Math.max(15, y - 6)}"
                    text-anchor="middle"
                    fill="#f2f4f6"
                    font-size="${buckets.length > 12 ? 0 : 18}">
                ${Math.round(b.volume).toLocaleString()}
              </text>
            ` : ''}
          `;
        }).join('')}
      </svg>
    `;
  }


  // WEEKLY REPORT: LAST 7 DAYS
  const weekStart = new Date(today);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);

  const weekly = filteredWorkouts.filter(w => w.date >= weekStart);
  setText(
    'weeklyReport',
    `${weekly.length} workout records · ${Math.round(
      weekly.reduce((s, w) => s + w.weight * w.reps, 0)
    ).toLocaleString()} kg volume`
  );

  // MONTHLY REPORT: CURRENT MONTH
  const monthStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );

  const monthly = filteredWorkouts.filter(w => w.date >= monthStart);
  setText(
    'monthlyReport',
    `${monthly.length} workout records · ${Math.round(
      monthly.reduce((s, w) => s + w.weight * w.reps, 0)
    ).toLocaleString()} kg volume`
  );
}


// WEIGHT HISTORY ANALYTICS

async function loadWeightHistory() {
  const chart = $('weightChart');
  const history = $('weightHistory');

  if (!chart || !history) return;

  try {
    const session = await getSession();

    if (!session) {
      chart.textContent = 'Please sign in to view weight history.';
      history.textContent = 'No weight records available.';
      return;
    }

    chart.textContent = 'Loading weight history...';
    history.textContent = 'Loading...';

    const { data, error } = await supabase
      .from('weight_history')
      .select('id, weight_kg, recorded_at')
      .eq('user_id', session.user.id)
      .order('recorded_at', { ascending: true });

    if (error) throw error;

    const entries = data || [];

    const currentWeight = Number(playerProfile?.body_weight);

    setText(
      'analyticsCurrentWeight',
      currentWeight > 0 ? `${currentWeight} kg` : '-- kg'
    );

    setText('analyticsWeightEntries', entries.length);

    if (!entries.length) {
      chart.textContent = 'No weight history available yet.';
      history.textContent = 'No weight records yet.';
      return;
    }

    // WEIGHT CHART

    const values = entries.map(entry => Number(entry.weight_kg));

    const minWeight = Math.min(...values);
    const maxWeight = Math.max(...values);

    const range = Math.max(maxWeight - minWeight, 1);

    const points = entries.map((entry, index) => {
      const x = entries.length === 1
        ? 300
        : 40 + index * (520 / (entries.length - 1));

      const y = 180 - (
        (Number(entry.weight_kg) - minWeight) / range
      ) * 130;

      return `${x},${y}`;
    }).join(' ');

    chart.innerHTML = `
      <svg viewBox="0 0 600 230"
           width="100%"
           role="img"
           aria-label="Body weight progress chart">

        <line x1="40" y1="180" x2="560" y2="180"
              stroke="#929ba7" stroke-width="1"/>

        <line x1="40" y1="30" x2="40" y2="180"
              stroke="#929ba7" stroke-width="1"/>

        <polyline
          points="${points}"
          fill="none"
          stroke="#d6ff35"
          stroke-width="4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        ${entries.map((entry, index) => {
          const x = entries.length === 1
            ? 300
            : 40 + index * (520 / (entries.length - 1));

          const y = 180 - (
            (Number(entry.weight_kg) - minWeight) / range
          ) * 130;

          return `
            <circle cx="${x}" cy="${y}" r="5"
                    fill="#d6ff35"/>
          `;
        }).join('')}

        <text x="45" y="20"
              fill="#929ba7" font-size="13">
          ${maxWeight.toFixed(1)} kg
        </text>

        <text x="45" y="215"
              fill="#929ba7" font-size="13">
          ${new Date(entries[0].recorded_at).toLocaleDateString()}
        </text>

        <text x="555" y="215"
              text-anchor="end"
              fill="#929ba7" font-size="13">
          ${new Date(entries[entries.length - 1].recorded_at).toLocaleDateString()}
        </text>
      </svg>
    `;

    // WEIGHT HISTORY LIST

    history.innerHTML = [...entries].reverse().map(entry => `
      <div class="entry">
        <strong>${Number(entry.weight_kg).toFixed(1)} kg</strong>
        <small class="muted">
          ${new Date(entry.recorded_at).toLocaleDateString()}
        </small>
      </div>
    `).join('');

  } catch (error) {
    console.error('Weight history failed:', error);
    chart.textContent = `Error: ${error.message}`;
    history.textContent = error.message;
  }
}

// PROFILE DISPLAY

function renderProfile() {
  if (!playerProfile) return;

  const points = Number(playerProfile.rank_points) || 0;
  const rank = rankFor(points);

  setText('profileName', playerProfile.username || 'Player');
  setText('profileCountry', playerProfile.country_code || 'Not set');
  setText('profileRank', rank);
  setText('profilePoints', points);
  setText('profileWorkouts', workouts.length);

  const bodyWeight = Number(playerProfile.body_weight);
  const height = Number(playerProfile.height_cm);

  setText(
    'profileBodyWeight',
    bodyWeight > 0 ? `${bodyWeight} kg` : '-- kg'
  );

  setText(
    'profileHeight',
    height > 0 ? `${height} cm` : '-- cm'
  );

  if ($('settingsUsername')) {
    $('settingsUsername').value = playerProfile.username || '';
  }

  if ($('settingsCountry')) {
    $('settingsCountry').value = playerProfile.country_code || '';
  }

  if ($('settingsBodyWeight')) {
    $('settingsBodyWeight').value =
      bodyWeight > 0 ? bodyWeight : '';
  }

  if ($('settingsHeight')) {
    $('settingsHeight').value =
      height > 0 ? height : '';
  }

  renderAchievements();
  updateProfileCounter();
}
// ACHIEVEMENTS SYSTEM

function renderAchievements() {
  const container = $('profileAchievements');
  if (!container) return;

  const achievements = [
    { name: 'FIRST STEP', description: 'Log your first workout.', target: 1, icon: '🏅' },
    { name: 'DEDICATED', description: 'Log 10 workouts.', target: 10, icon: '🏋️' },
    { name: 'IRON MIND', description: 'Log 25 workouts.', target: 25, icon: '💪' },
    { name: 'UNSTOPPABLE', description: 'Log 50 workouts.', target: 50, icon: '💎' },
    { name: 'LEGENDARY', description: 'Log 100 workouts.', target: 100, icon: '🏆' }
  ];

  const total = workouts.length;
  const unlockedAchievements = achievements.filter(a => total >= a.target);
  const unlocked = unlockedAchievements.length;

  // Check which achievements were already unlocked.
  const storageKey = 'itp_seen_achievements_v1';
  let seenAchievements = localStorage.getItem(storageKey);
  let isFirstCheck = false;

  try {
    seenAchievements = seenAchievements
      ? JSON.parse(seenAchievements)
      : null;

    if (!Array.isArray(seenAchievements)) {
      seenAchievements = unlockedAchievements.map(a => a.name);
      isFirstCheck = true;
      localStorage.setItem(storageKey, JSON.stringify(seenAchievements));
    }
  } catch (error) {
    seenAchievements = unlockedAchievements.map(a => a.name);
    isFirstCheck = true;
    localStorage.setItem(storageKey, JSON.stringify(seenAchievements));
  }

  // Detect newly unlocked achievements.
  const newlyUnlocked = isFirstCheck
    ? []
    : unlockedAchievements.filter(a => !seenAchievements.includes(a.name));

  // Save the current unlocked achievements.
  if (newlyUnlocked.length > 0) {
    const updatedSeen = [
      ...seenAchievements,
      ...newlyUnlocked.map(a => a.name)
    ];

    localStorage.setItem(storageKey, JSON.stringify(updatedSeen));

    // Show celebration notification.
    const oldToast = $('achievementToast');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.id = 'achievementToast';

    const icon = document.createElement('span');
    icon.className = 'achievement-toast-icon';
    icon.textContent = newlyUnlocked[0].icon;

    const content = document.createElement('div');
    content.className = 'achievement-toast-content';

    const title = document.createElement('strong');
    title.textContent = 'ACHIEVEMENT UNLOCKED!';

    const description = document.createElement('p');
    description.textContent = newlyUnlocked.map(a => a.name).join(' • ');

    content.appendChild(title);
    content.appendChild(description);

    const continueButton = document.createElement('button');
continueButton.className = 'achievement-continue';
continueButton.textContent = 'CONTINUE';

content.appendChild(continueButton);

toast.appendChild(icon);
toast.appendChild(content);

document.body.appendChild(toast);

continueButton.addEventListener('click', () => {
  toast.classList.add('achievement-toast-hide');

  setTimeout(() => {
    toast.remove();
  }, 300);
});
  }

  container.innerHTML = `
    <h3>ACHIEVEMENTS</h3>

    <p class="achievement-summary">
      <strong>${unlocked}</strong> / 5 Unlocked
    </p>

    <div class="achievement-list">
      ${achievements.map(a => {
        const done = total >= a.target;

        return `
          <div class="achievement-item ${done ? 'unlocked' : 'locked'}">
            <span class="achievement-icon">${a.icon}</span>

            <div class="achievement-content">
              <strong>${a.name}</strong>
              <p>${a.description}</p>
              <span class="achievement-progress">
                ${Math.min(total, a.target)} / ${a.target}
              </span>
            </div>

            <span class="achievement-status">
              ${done ? '✓' : '🔒'}
            </span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
  function askSet(title, workout) {
    const d = $('setDialog');
    $('setTitle').textContent = title;
    $('setWeight').value = workout.weight;
    $('setReps').value = workout.reps;
    d.returnValue = '';
    d.showModal();
    return new Promise(resolve => d.addEventListener('close', () => resolve(
      d.returnValue === 'save'
        ? { weight: Number($('setWeight').value), reps: Number($('setReps').value) }
        : null), { once: true }));
  }

  const validSet = (w, r) =>
    Number.isFinite(w) && w >= 0 && w <= 500 && Number.isInteger(r) && r >= 1 && r <= 100;

  // EDIT WORKOUT

  async function editWorkout(localId) {
    const workout = workouts.find(item => item.local_id === localId);
    if (!workout) return;
    const set = await askSet('Edit performance', workout);
    if (!set) return;
    if (!validSet(set.weight, set.reps)) return msg('Enter valid weight (0-500) and reps.');
    Object.assign(workout, set, { dirty: true });
    if (!saveWorkouts()) return;
    render();
    msg('Saved on this device.');
    await syncWorkouts();
    await loadPlayerStats();
  }

  async function logNewPerformance(localId) {
    const workout = workouts.find(item => item.local_id === localId);
    if (!workout) return;
    const set = await askSet('New performance', workout);
    if (!set) return;
    if (!validSet(set.weight, set.reps)) return msg('Enter valid weight (0-500) and reps.');
    workouts.unshift({
      local_id: makeId(),
      parent_local_id: workout.parent_local_id || workout.local_id,
      exercise: workout.exercise,
      ...set,
      date: new Date().toISOString(),
      pending: true
    });
    if (!saveWorkouts()) return;
    render();
    msg('Saved on this device.');
    await syncWorkouts();
    await loadPlayerStats();
  }

  // DELETE WORKOUT

  async function deleteWorkout(localId) {
    const workout = workouts.find(item => item.local_id === localId);
    if (!workout || !confirm('Are you sure you want to delete this performance?')) return;
    const ids = new Set(workouts
      .filter(i => i.local_id === localId || (!workout.parent_local_id && i.parent_local_id === localId))
      .map(i => i.local_id));
    deletedIds = [...new Set([...deletedIds, ...ids])];
    saveDeletedIds();
    workouts = workouts.filter(i => !ids.has(i.local_id));
    saveWorkouts();
    render();
    msg('Deleted.');
    await syncWorkouts();
    await loadPlayerStats();
  }

  // HISTORY BUTTONS

  const history = $('workoutHistory');

  if (history) {
    history.addEventListener('click', async (event) => {
      const button = event.target.closest('button[data-action]');

      if (!button) return;

      const localId = button.dataset.id;
      const action = button.dataset.action;

      if (action === 'edit') {
        await editWorkout(localId);
      }
if (action === 'log') {
  await logNewPerformance(localId);
}
      if (action === 'delete') {
        await deleteWorkout(localId);
      }
    });
  }

  // CUSTOM EXERCISE

  const exerciseSelect = $('exerciseSelect');
  const customField = $('customExerciseField');
  const customInput = $('customExercise');

  function updateCustomExercise() {
    if (!exerciseSelect || !customField) return;

    const custom = exerciseSelect.value === 'OTHER';

    customField.classList.toggle('hidden', !custom);

    if (customInput) {
      customInput.required = custom;
    }
  }

  if (exerciseSelect) {
    exerciseSelect.addEventListener('change', updateCustomExercise);
    updateCustomExercise();
  }

  // PLAYER STATS AND PROFILE

  async function loadPlayerStats() {
    if (!supabase) return;

    try {
      const session = await getSession();

      if (!session) {
        playerProfile = null;
        setText('rank', 'ROOKIE');
        setText('points', '0');
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select(`
  id,
  username,
  country_code,
  rank_points,
  profile_change_week,
  profile_changes_used,
  body_weight,
  height_cm
`)
        .eq('id', session.user.id)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error('No profile found for the signed-in user.');
      }

      playerProfile = data;

      const points = Number(data.rank_points) || 0;

      setText('points', points);
      setText('rank', rankFor(points));

      renderProfile();

    } catch (error) {
      console.error('Player stats failed:', error);
      msg('Player stats error: ' + error.message);
    }
  }


// SAVE PROFILE SETTINGS

const profileSettingsForm = $('profileSettingsForm');

if (profileSettingsForm) {
  profileSettingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!supabase) {
      setText('settingsMessage', 'Supabase is not configured.');
      return;
    }

    const session = await getSession();

    if (!session) {
      setText('settingsMessage', 'Please sign in first.');
      return;
    }

    if (!playerProfile) {
      await loadPlayerStats();
    }

    if (!playerProfile) {
      setText('settingsMessage', 'Could not load your profile.');
      return;
    }

    const username = $('settingsUsername')?.value.trim() || '';
    const country = $('settingsCountry')?.value || '';

    const weightText = $('settingsBodyWeight')?.value.trim() || '';
    const heightText = $('settingsHeight')?.value.trim() || '';

    const bodyWeight = weightText === '' ? null : Number(weightText);
    const height = heightText === '' ? null : Number(heightText);

    if (username.length < 3) {
      setText('settingsMessage', 'Username must contain at least 3 characters.');
      return;
    }

    if (
      bodyWeight !== null &&
      (!Number.isFinite(bodyWeight) || bodyWeight < 1 || bodyWeight > 500)
    ) {
      setText('settingsMessage', 'Enter a valid body weight.');
      return;
    }

    if (
      height !== null &&
      (!Number.isFinite(height) || height < 50 || height > 250)
    ) {
      setText('settingsMessage', 'Enter a valid height.');
      return;
    }

    const usernameChanged = username !== (playerProfile.username || '');
    const countryChanged = country !== (playerProfile.country_code || '');

    const oldWeight = playerProfile.body_weight == null
      ? null
      : Number(playerProfile.body_weight);

    const weightChanged = bodyWeight !== oldWeight;
    const heightChanged = height !== (
      playerProfile.height_cm == null
        ? null
        : Number(playerProfile.height_cm)
    );

    if (
      !usernameChanged &&
      !countryChanged &&
      !weightChanged &&
      !heightChanged
    ) {
      setText('settingsMessage', 'No changes to save.');
      return;
    }

    const saveButton = $('saveProfile');
    if (saveButton) saveButton.disabled = true;

    setText('settingsMessage', 'Saving changes...');

    try {
      // Save username and country separately.
      // This preserves the existing weekly profile-change system.
      if (usernameChanged || countryChanged) {
        const { error } = await supabase
          .from('profiles')
          .update({
            username,
            country_code: country
          })
          .eq('id', session.user.id);

        if (error) throw error;
      }

      // Save body measurements separately.
      if (weightChanged || heightChanged) {
        const { error } = await supabase
          .from('profiles')
          .update({
            body_weight: bodyWeight,
            height_cm: height
          })
          .eq('id', session.user.id);

        if (error) throw error;
      }

      // Add a history entry only when a valid weight is changed.
      if (weightChanged && bodyWeight !== null) {
        const { error } = await supabase
          .from('weight_history')
          .insert({
            user_id: session.user.id,
            weight_kg: bodyWeight
          });

        if (error) throw error;
      }

      await loadPlayerStats();

      setText('settingsMessage', 'Profile and measurements saved successfully.');

    } catch (error) {
      console.error('Profile update failed:', error);

      const errorMessage = error.message || 'Profile update failed.';

      if (errorMessage.includes('Weekly profile change limit reached')) {
        setText(
          'settingsMessage',
          'Weekly limit reached. You can change your profile again next week.'
        );
      } else {
        setText('settingsMessage', errorMessage);
      }

      await loadPlayerStats();

    } finally {
      if (saveButton) saveButton.disabled = false;
    }
  });
}


  // PROFILE TO SETTINGS BUTTON

  const profileSettingsButton = $('profileSettingsButton');

  if (profileSettingsButton) {
    profileSettingsButton.addEventListener('click', () => {
      showTab('settings');
    });
  }


// CLOUD SYNCHRONIZATION

const COLS = 'local_id,parent_local_id,exercise,weight,reps,performed_at';

async function fetchPages(build) {
  const all = [];
  for (;;) {
    const { data, error } = await build().range(all.length, all.length + 999);
    if (error) throw error;
    if (!data.length) return all;
    all.push(...data);
  }
}

// since = null downloads everything; otherwise only rows changed or deleted after it.
async function pull(userId, since) {
  try {
    const rows = await fetchPages(() => {
      const q = supabase.from('workouts').select(COLS + ',updated_at').eq('user_id', userId);
      return (since ? q.gt('updated_at', since) : q).order('updated_at').order('local_id');
    });
    const gone = since ? await fetchPages(() => supabase.from('deleted_workouts')
      .select('local_id').eq('user_id', userId).gt('deleted_at', since).order('deleted_at').order('local_id')) : [];
    return { rows, gone, full: !since, newest: rows.length ? rows[rows.length - 1].updated_at : null };
  } catch (error) {
    if (error.code !== '42703') throw error; // updated_at not installed yet
    const rows = await fetchPages(() => supabase.from('workouts').select(COLS).eq('user_id', userId).order('local_id'));
    return { rows, gone: [], full: true, newest: null };
  }
}

async function syncWorkouts() {
  if (!supabase || !currentStorageUserId) return;
  if (syncPromise) { syncAgain = true; return syncPromise; }
  const userId = currentStorageUserId;
  const stale = () => currentStorageUserId !== userId;

  syncPromise = (async () => {
    try {
      const session = await getSession();
      if (!session || session.user.id !== userId || stale()) return;
      const table = () => supabase.from('workouts');

      const removed = [...deletedIds];
      for (let i = 0; i < removed.length; i += 100) {
        const { error } = await table().delete().eq('user_id', userId)
          .in('local_id', removed.slice(i, i + 100));
        if (error) throw error;
      }
      if (stale()) return;
      deletedIds = deletedIds.filter(id => !removed.includes(id));
      saveDeletedIds();

      for (const w of workouts.filter(w => w.dirty && !w.pending)) {
        const sent = { weight: w.weight, reps: w.reps };
        const { error } = await table().update(sent).eq('user_id', userId).eq('local_id', w.local_id);
        if (error) throw error;
        if (w.weight === sent.weight && w.reps === sent.reps) delete w.dirty;
      }

      // Upload new records, skipping any that already reached the server.
      const pending = workouts.filter(w => w.pending);
      for (let i = 0; i < pending.length; i += 100) {
        const batch = pending.slice(i, i + 100);
        const { data, error } = await table().select('local_id').eq('user_id', userId)
          .in('local_id', batch.map(w => w.local_id));
        if (error) throw error;
        const there = new Set(data.map(w => w.local_id));
        const rows = batch.filter(w => !there.has(w.local_id)).map(w => ({
          user_id: userId,
          local_id: w.local_id,
          parent_local_id: w.parent_local_id || null,
          exercise: w.exercise,
          weight: Number(w.weight) || 0,
          reps: Number(w.reps) || 0,
          performed_at: w.date || new Date().toISOString()
        }));
        if (rows.length) {
          const result = await table().insert(rows);
          if (result.error) throw result.error;
        }
        // An edit made before this upload finished stays dirty and is sent next time.
        batch.forEach(w => { if (!there.has(w.local_id)) delete w.dirty; delete w.pending; });
        if (batch.some(w => w.dirty)) syncAgain = true;
        saveWorkouts();
      }
      if (stale()) return;

      const stampKey = `awi_synced_${userId}`;
      const stamp = localStorage.getItem(getWorkoutStorageKey()) === null ? null : localStorage.getItem(stampKey);
      // One minute of overlap so nothing committed late is missed.
      const since = stamp ? new Date(Date.parse(stamp) - 60000).toISOString() : null;
      const cloud = await pull(userId, since);
      if (stale()) return;

      const merged = new Map(cloud.full ? [] : workouts.map(w => [w.local_id, w]));
      cloud.gone.forEach(w => merged.delete(w.local_id));
      cloud.rows.forEach(w => merged.set(w.local_id, {
        local_id: w.local_id,
        parent_local_id: w.parent_local_id || null,
        exercise: w.exercise,
        weight: Number(w.weight) || 0,
        reps: Number(w.reps) || 0,
        date: w.performed_at
      }));
      // Keep changes made while this sync was running.
      workouts.forEach(w => { if (w.dirty || w.pending) merged.set(w.local_id, w); });
      deletedIds.forEach(id => merged.delete(id));
      workouts = [...merged.values()].sort((a, b) => new Date(b.date) - new Date(a.date));
      if (!saveWorkouts()) throw new Error('Could not save workouts locally.');
      if (cloud.newest) localStorage.setItem(stampKey, cloud.newest);
      render();
      msg('Cloud sync completed successfully.');
    } catch (error) {
      console.error('Cloud sync failed:', error);
      msg('Saved on this device. Will sync when the connection works.');
    } finally {
      if (!stale()) {
        syncPromise = null;
        if (syncAgain) { syncAgain = false; setTimeout(syncWorkouts, 0); }
      }
    }
  })();

  return syncPromise;
}

window.addEventListener('online', () => syncWorkouts().then(loadPlayerStats));

  // ADD WORKOUT

  const workoutForm = $('workoutForm');

  if (workoutForm) {
    workoutForm.addEventListener('submit', async (event) => {
      event.preventDefault();
const selectedExercise = exerciseSelect?.value || '';

      const exercise = selectedExercise === 'OTHER'
        ? customInput?.value.trim() || ''
        : selectedExercise;

      const weight = Number($('weight')?.value);
      const reps = Number($('reps')?.value);

      if (
        !exercise ||
        !Number.isFinite(weight) ||
        weight < 0 || weight > 500 ||
        !Number.isFinite(reps) ||
        !Number.isInteger(reps) ||
        reps < 1 ||
        reps > 100
      ) {
        msg('Enter a valid exercise, weight and rep count.');
        return;
      }

      const sets = Math.min(10, Math.max(1, Math.floor(Number($('sets')?.value) || 1)));
      const firstId = makeId();
      const date = new Date().toISOString();
      workouts.unshift(...Array.from({ length: sets }, (_, n) => ({
        local_id: n ? makeId() : firstId,
        parent_local_id: n ? firstId : null,
        exercise, weight, reps, date, pending: true
      })));

      if (!saveWorkouts()) return;

      workoutForm.reset();
      updateCustomExercise();
      render();

      msg('Workout saved on this device.');

      if (supabase) {
        await syncWorkouts();
        await loadPlayerStats();
      }
    });
  }
// AUTH STATE

  async function authState() {
    if (!supabase) {
      setText('authStatus', 'Supabase not configured');
      updateNavigation(false);
      return;
    }

    try {
      const session = await getSession();
      const signedIn = Boolean(session);

      setText(
        'authStatus',
        signedIn ? 'Signed in' : 'Not signed in'
      );

      updateNavigation(signedIn);
      switchUser(session ? session.user.id : null, firstAuthCheck && !freshLogin);
      firstAuthCheck = false;

      if (signedIn) {
        await syncWorkouts();
        await loadPlayerStats();
      } else {
        playerProfile = null;
        setText('rank', 'ROOKIE');
        setText('points', '0');
        setText('profileName', 'Player');
        setText('profileCountry', 'Not set');
        setText('profileRank', 'ROOKIE');
        setText('profilePoints', '0');
        setText('profileWorkouts', workouts.length);
      }

    } catch (error) {
      console.error('Auth state failed:', error);
      setText('authStatus', 'Unable to check account');
    }
  }
// SIGN UP

  const signupButton = $('signup');

  if (signupButton) {
    signupButton.addEventListener('click', async () => {
      if (!supabase) {
        msg('Configure Supabase first.');
        return;
      }

      const username = $('username')?.value.trim() || '';
      const email = $('email')?.value.trim() || '';
      const password = $('password')?.value || '';
      const country = $('country')?.value || '';

      if (username.length < 3) {
        msg('Username must contain at least 3 characters.');
        return;
      }

      if (!email || !password) {
        msg('Enter your email and password.');
        return;
      }

      signupButton.disabled = true;

      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: REDIRECT_URL,
            data: {
              username,
              country_code: country
            }
          }
        });
     if (error) throw error;

        msg(data.session
          ? 'Account created successfully.'
          : 'Check your email to confirm your account.');

        await authState();

      } catch (error) {
        msg(error.message || 'Sign-up failed.');
      } finally {
        signupButton.disabled = false;
      }
    });
  }

  // SIGN IN

  const signinButton = $('signin');

  if (signinButton) {
    signinButton.addEventListener('click', async () => {
      if (!supabase) {
        msg('Configure Supabase first.');
        return;
      }

      const email = $('email')?.value.trim() || '';
      const password = $('password')?.value || '';

      if (!email || !password) {
        msg('Enter your email and password.');
        return;
      }

      signinButton.disabled = true;

      try {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;

        msg('Signed in successfully.');

        await authState();
        await loadBoard();

      } catch (error) {
        msg(error.message || 'Sign-in failed.');
      } finally {
        signinButton.disabled = false;
      }
    });
  }
// GOOGLE SIGN IN

const googleSigninButton = $('googleSignin');

if (googleSigninButton) {
  googleSigninButton.addEventListener('click', async () => {
    if (!supabase) {
      msg('Configure Supabase first.');
      return;
    }

    googleSigninButton.disabled = true;

    try {
      sessionStorage.setItem('awi_oauth', '1');
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + window.location.pathname
        }
      });

      if (error) throw error;

    } catch (error) {
      msg(error.message || 'Google sign-in failed.');
      googleSigninButton.disabled = false;
    }
  });
}
  // SIGN OUT

  async function signOutUser() {
    if (!supabase) {
      msg('Configure Supabase first.');
      return;
    }

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      switchUser(null);

      setText('authStatus', 'Not signed in');
      setText('rank', 'ROOKIE');
      setText('points', '0');

      msg('Signed out.');

      updateNavigation(false);

    } catch (error) {
      msg(error.message || 'Sign-out failed.');
    }
  }

  const signoutButton = $('signout');
  const settingsSignoutButton = $('settingsSignout');

  if (signoutButton) {
    signoutButton.addEventListener('click', signOutUser);
  }

  if (settingsSignoutButton) {
    settingsSignoutButton.addEventListener('click', signOutUser);
  }

  $('deleteAccount')?.addEventListener('click', async () => {
    if (!supabase || !currentStorageUserId) return;
    if (!confirm('Delete your account and all your data? This cannot be undone.')) return;
    const { error } = await supabase.rpc('delete_my_account');
    if (error) return msg('Could not delete the account. Try again.');
    localStorage.removeItem(getWorkoutStorageKey());
    localStorage.removeItem(getDeletedStorageKey());
    localStorage.removeItem(`awi_chat_${currentStorageUserId}`);
    await supabase.auth.signOut({ scope: 'local' });
    location.reload();
  });

  // LAST PERFORMANCE
  function showLastSet() {
    const picked = $('exerciseSelect').value;
    const name = (picked === 'OTHER' ? $('customExercise')?.value || '' : picked).trim().toLowerCase();
    const last = name && workouts
      .filter(w => w.exercise.trim().toLowerCase() === name)
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    $('lastSet').classList.toggle('hidden', !last);
    if (!last) return;
    $('lastSetValue').textContent = `${last.weight} kg × ${last.reps}`;
    $('weight').value = last.weight;
    $('reps').value = last.reps;
  }
  $('exerciseSelect').addEventListener('change', () => {
    $('weight').value = '';
    $('reps').value = '';
    showLastSet();
  });
  $('customExercise')?.addEventListener('change', showLastSet);
  $('addWeight').addEventListener('click', () => {
    $('weight').value = Math.min(500, Number($('weight').value) + 2.5);
  });

  // REST TIMER: based on the clock, so it stays correct after the screen sleeps.
  let restEnd = 0;
  let restTick = null;
  function drawRest() {
    const left = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000));
    $('restTime').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (left) return;
    clearInterval(restTick);
    if (restEnd) navigator.vibrate?.([300, 150, 300]);
    restEnd = 0;
  }
  document.querySelectorAll('[data-rest]').forEach(button => button.addEventListener('click', () => {
    clearInterval(restTick);
    const seconds = Number(button.dataset.rest);
    restEnd = seconds ? Date.now() + seconds * 1000 : 0;
    if (seconds) restTick = setInterval(drawRest, 250);
    drawRest();
  }));

  window.awiSupabase = () => supabase;

  // GLOBAL LEADERBOARD

  async function loadBoard() {
    const board = $('board');
    if (!board) return;

    if (!supabase) {
      board.textContent = 'Configure Supabase to load the leaderboard.';
      return;
    }

    board.textContent = 'Loading leaderboard...';

    try {
      const { data, error } = await supabase
        .from('global_leaderboard')
        .select('username,country_code,rank_points,player_rank,global_rank,country_rank')
        .order('rank_points', { ascending: false })
        .limit(100);

      if (error) throw error;

      if (!data || !data.length) {
        board.textContent = 'No players yet. Be the first to join.';
        return;
      }

      board.innerHTML = data.map((player) => {
        const position = Number(player.global_rank);

        let podiumClass = '';
        let medal = '';

        if (position === 1) {
          podiumClass = 'podium-gold';
          medal = '🥇';
        } else if (position === 2) {
          podiumClass = 'podium-silver';
          medal = '🥈';
        } else if (position === 3) {
          podiumClass = 'podium-bronze';
          medal = '🥉';
        }

        return `
          <div class="player ${podiumClass}">
            <span>
              ${medal ? medal + ' ' : ''}
              #${esc(player.global_rank ?? '—')} ·
              ${esc(player.username)}
              <small class="muted">
                ${esc(player.country_code || '')}
              </small>
            </span>

            <span>
              <strong>
                ${esc(player.player_rank || rankFor(player.rank_points))}
              </strong>
              · ${Number(player.rank_points) || 0} pts
            </span>
          </div>
        `;
      }).join('');

    } catch (error) {
      console.error('Leaderboard failed:', error);
      board.textContent = error.message || 'Could not load leaderboard.';
    }
  }

  const refreshButton = $('refreshBoard');

  if (refreshButton) {
    refreshButton.addEventListener('click', loadBoard);
  }

  // INITIALIZE

  render();
  authState();

})();
