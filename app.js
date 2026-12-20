
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const KEY = 'itp_workouts_v1';

  const REDIRECT_URL =
    'https://yff268280-alt.github.io/iron-track-pro/';

  function makeId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'workout_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
  }

  function readWorkouts() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error('Could not read workouts:', error);
      return [];
    }
  }

  let workouts = readWorkouts();
  let supabase = null;
  let syncPromise = null;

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
  }

  function saveWorkouts() {
    try {
      localStorage.setItem(KEY, JSON.stringify(workouts));
      return true;
    } catch (error) {
      console.error(error);
      msg('Could not save workouts locally.');
      return false;
    }
  }

  function prepareLocalWorkouts() {
    let changed = false;

    workouts = workouts.map((workout) => {
      if (workout.local_id) return workout;
      changed = true;
      return { ...workout, local_id: makeId() };
    });

    if (changed) saveWorkouts();
  }

  function render() {
    setText('count', workouts.length);

    const recent = $('recent');
    if (!recent) return;

    recent.innerHTML = workouts.length
      ? workouts.slice(0, 5).map((workout) => `
          <div class="entry">
            <span>${esc(workout.exercise)} · ${Number(workout.weight) || 0} kg × ${Number(workout.reps) || 0}</span>
            <span class="muted">${workout.date ? new Date(workout.date).toLocaleDateString() : ''}</span>
          </div>
        `).join('')
      : 'No workouts logged yet.';
  }

  async function loadPlayerStats() {
    if (!supabase) return;

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const session = sessionData.session;

      if (!session) {
        setText('rank', 'ROOKIE');
        setText('points', '0');
        return;
      }

      const userId = session.user.id;

      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, rank_points')
        .eq('id', userId);

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error('No profile found for the signed-in user.');
      }

      const points = Number(data[0].rank_points) || 0;

      setText('points', points);
      setText('rank', rankFor(points));

    } catch (error) {
      console.error('Player stats failed:', error);
      msg('Player stats error: ' + error.message);
    }
  }

  async function syncWorkouts() {
    if (!supabase) return;
    if (syncPromise) return syncPromise;

    syncPromise = (async () => {
      try {
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionData.session;
        if (!session) return;

        const userId = session.user.id;

        prepareLocalWorkouts();

        if (workouts.length) {
          const rows = workouts.map((workout) => ({
            user_id: userId,
            local_id: workout.local_id,
            exercise: String(workout.exercise || ''),
            weight: Number(workout.weight) || 0,
            reps: Number(workout.reps) || 0,
            performed_at: workout.date || new Date().toISOString()
          }));

          const { error: uploadError } = await supabase
            .from('workouts')
            .upsert(rows, {
              onConflict: 'user_id,local_id'
            });

          if (uploadError) throw uploadError;
        }

        const { data: cloudWorkouts, error: downloadError } =
          await supabase
            .from('workouts')
            .select('local_id,exercise,weight,reps,performed_at')
            .order('performed_at', { ascending: false });

        if (downloadError) throw downloadError;

        const merged = new Map();

        workouts.forEach((workout) => {
          merged.set(workout.local_id, workout);
        });

        (cloudWorkouts || []).forEach((workout) => {
          merged.set(workout.local_id, {
            local_id: workout.local_id,
            exercise: workout.exercise,
            weight: Number(workout.weight) || 0,
            reps: Number(workout.reps) || 0,
            date: workout.performed_at
          });
        });

        workouts = Array.from(merged.values()).sort((a, b) =>
          new Date(b.date || 0) - new Date(a.date || 0)
        );

        saveWorkouts();
        render();

        msg('Cloud sync completed successfully.');

      } catch (error) {
        console.error('Workout sync failed:', error);
        msg('Cloud sync failed: ' + error.message);
      } finally {
        syncPromise = null;
      }
    })();

    return syncPromise;
  }

  function showTab(tabName, clickedButton) {
    document.querySelectorAll('.tab').forEach((button) => {
      button.classList.toggle('active', button === clickedButton);
    });

    document.querySelectorAll('.panel').forEach((panel) => {
      panel.classList.add('hidden');
    });

    const panel = $(tabName);
    if (panel) panel.classList.remove('hidden');

    if (tabName === 'leaderboard') loadBoard();
    if (tabName === 'account') authState();
  }

  document.querySelectorAll('.tab').forEach((button) => {
    button.addEventListener('click', () => {
      showTab(button.dataset.tab, button);
    });
  });

  const workoutForm = $('workoutForm');

  if (workoutForm) {
    workoutForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const exercise = $('exercise')?.value.trim() || '';
      const weight = Number($('weight')?.value);
      const reps = Number($('reps')?.value);

      if (
        !exercise ||
        !Number.isFinite(weight) ||
        weight < 0 ||
        !Number.isFinite(reps) ||
        reps < 1 ||
        !Number.isInteger(reps)
      ) {
        msg('Enter a valid exercise, weight and rep count.');
        return;
      }

      workouts.unshift({
        local_id: makeId(),
        exercise,
        weight,
        reps,
        date: new Date().toISOString()
      });

      saveWorkouts();
      workoutForm.reset();
      render();

      msg('Workout saved on this device.');

      if (supabase) {
        await syncWorkouts();
        await loadPlayerStats();
      }
    });
  }

  async function authState() {
    if (!supabase) {
      setText('authStatus', 'Supabase not configured');
      return;
    }

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) throw error;

      const signedIn = Boolean(data.session);

      setText('authStatus', signedIn ? 'Signed in' : 'Not signed in');

      if (signedIn) {
        await syncWorkouts();
        await loadPlayerStats();
      } else {
        setText('rank', 'ROOKIE');
        setText('points', '0');
      }

    } catch (error) {
      console.error('Auth state failed:', error);
      setText('authStatus', 'Unable to check account');
    }
  }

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

  const signoutButton = $('signout');

  if (signoutButton) {
    signoutButton.addEventListener('click', async () => {
      if (!supabase) {
        msg('Configure Supabase first.');
        return;
      }

      try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;

        setText('authStatus', 'Not signed in');
        setText('rank', 'ROOKIE');
        setText('points', '0');

        msg('Signed out.');

      } catch (error) {
        msg(error.message || 'Sign-out failed.');
      }
    });
  }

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

      if (!data || data.length === 0) {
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
              <small class="muted">${esc(player.country_code || '')}</small>
            </span>
            <span>
              <strong>${esc(player.player_rank || rankFor(player.rank_points))}</strong>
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

  prepareLocalWorkouts();
  render();
  authState();

})();
