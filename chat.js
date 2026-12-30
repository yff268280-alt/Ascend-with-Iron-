(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const dialog = $('chatDialog');
  let me = null, friend = null, timer = null, busy = false;
  const key = () => `awi_chat_${me}`;
  const load = () => { try { return JSON.parse(localStorage.getItem(key())) || {}; } catch (e) { return {}; } };
  const status = text => { $('chatStatus').textContent = text; };

  function el(tag, text, cls) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function button(label, action) {
    const b = el('button', label, 'secondary');
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }

  function store(friendId, message) {
    const all = load();
    const list = all[friendId] || (all[friendId] = []);
    if (!list.some(m => m.id === message.id)) list.push(message);
    all[friendId] = list.slice(-300);
    localStorage.setItem(key(), JSON.stringify(all));
  }

  function draw() {
    $('chatFriends').hidden = !!friend;
    $('chatRoom').hidden = !friend;
    if (!friend) return;
    $('chatName').textContent = friend.username;
    const box = $('chatMessages');
    box.replaceChildren(...(load()[friend.id] || []).map(m => el('p', m.body, m.mine ? 'player mine' : 'player')));
    box.scrollTop = box.scrollHeight;
  }

  // Save on the phone first, only then remove from the server.
  async function receive(sb) {
    const { data, error } = await sb.from('messages').select('id,sender,body').eq('recipient', me).order('created_at').limit(100);
    if (error) throw error;
    if (!data.length) return;
    data.forEach(m => store(m.sender, { id: m.id, body: m.body, mine: false }));
    await sb.from('messages').delete().in('id', data.map(m => m.id));
    if (friend) draw();
  }

  async function friends(sb) {
    const { data, error } = await sb.rpc('my_friends');
    if (error) throw error;
    const act = async (id, what) => { await sb.rpc('friend_action', { other: id, act: what }); refresh(); };
    $('friendList').replaceChildren(...data.map(f => {
      const row = el('div', '', 'friend');
      const unread = (load()[f.id] || []).length;
      row.append(el('b', f.username, 'player'));
      if (f.status === 'blocked') {
        row.append(el('span', 'Blocked'), button('Unblock', () => act(f.id, 'unblock')));
        return row;
      }
      if (f.status === 'accepted') row.append(button(unread ? `Chat (${unread})` : 'Chat', () => { friend = f; draw(); }));
      else if (f.incoming) row.append(button('Accept', () => act(f.id, 'accept')));
      else row.append(el('span', 'Pending'));
      row.append(button('Block', () => confirm('Block this user?') && act(f.id, 'block')));
      return row;
    }));
  }

  async function refresh() {
    const sb = window.awiSupabase?.();
    if (busy || !sb || document.hidden) return;
    busy = true;
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { status('Sign in to chat.'); return; }
      me = session.user.id;
      await receive(sb);
      if (!friend) await friends(sb);
      status('');
    } catch (error) {
      console.error(error);
      status('Chat is unavailable. Check your connection.');
    } finally { busy = false; }
  }

  $('chatOpen').addEventListener('click', () => {
    friend = null; me = null;
    $('friendList').replaceChildren();
    draw(); dialog.showModal(); refresh();
    timer = setInterval(refresh, 10000);
  });
  dialog.addEventListener('close', () => clearInterval(timer));
  $('chatClose').addEventListener('click', () => dialog.close());
  $('chatBack').addEventListener('click', () => { friend = null; draw(); refresh(); });
  $('friendForm').addEventListener('submit', async event => {
    event.preventDefault();
    const sb = window.awiSupabase?.();
    if (!sb || !me) return;
    const { data, error } = await sb.rpc('friend_request', { name: $('friendName').value });
    status(error ? 'Chat is unavailable. Check your connection.' : data === 'sent' ? 'Request sent.' : 'User not found.');
    if (!error) $('friendName').value = '';
  });
  $('chatForm').addEventListener('submit', async event => {
    event.preventDefault();
    const sb = window.awiSupabase?.();
    const input = $('chatText');
    const body = input.value.trim();
    const to = friend;
    if (!sb || !to || !body) return;
    const id = crypto.randomUUID();
    const { error } = await sb.from('messages').insert({ id, sender: me, recipient: to.id, body });
    if (error) return status('Message not sent.');
    input.value = '';
    store(to.id, { id, body, mine: true });
    draw();
  });
})();
