(() => {
  'use strict';
  const LANGS = ['en','ar','fr','zh','ja','es','de','tr','ru'];
  let lang = 'en';
  try { lang = localStorage.getItem('awi_lang') || navigator.language.slice(0,2); } catch (e) {}
  if (!LANGS.includes(lang)) lang = 'en';
  // English|Arabic|French|Chinese|Japanese
  const D = `Home|الرئيسية|Accueil|首页|ホーム|Inicio|Start|Ana sayfa|Главная
Workouts|التمارين|Séances|训练|トレ|Entrenos|Training|Antrenman|Тренинг
Ranks|الترتيب|Rangs|排名|順位|Rangos|Ränge|Sıralama|Рейтинг
Stats|الإحصاء|Stats|统计|統計|Datos|Statistik|İstatistik|Графики
Profile|الملف|Profil|我的|プロフ|Perfil|Profil|Profil|Профиль
Settings|الإعدادات|Réglages|设置|設定|Ajustes|Optionen|Ayarlar|Опции
Account|الحساب|Compte|账户|アカウント|Cuenta|Konto|Hesap|Аккаунт
Track your work.|سجّل تمارينك.|Suivez vos efforts.|记录你的训练。|努力を記録。|Registra tu trabajo.|Erfasse dein Training.|Antrenmanını kaydet.|Записывай тренировки.
Earn your rank.|واكسب رتبتك.|Gagnez votre rang.|赢得你的段位。|ランクを上げよう。|Gana tu rango.|Verdiene deinen Rang.|Rütbeni kazan.|Заслужи свой ранг.
Built through consistency|يُبنى بالالتزام|Forgé par la régularité|贵在坚持|継続は力なり|Forjado con constancia|Durch Beständigkeit|İstikrarla inşa edilir|Сила в постоянстве
Your training history, strength progress and global standing.|سجل تدريبك وتطور قوتك وترتيبك العالمي.|Votre historique, vos progrès et votre classement.|训练记录、力量进步与全球排名。|トレ履歴、筋力の伸び、世界順位。|Tu historial, progreso y posición mundial.|Dein Verlauf, Fortschritt und Weltrang.|Geçmişin, gelişimin ve dünya sıralaman.|История, прогресс и место в мире.
Player rank|الرتبة|Rang|段位|ランク|Rango|Rang|Rütbe|Ранг
Rank points|النقاط|Points|积分|ポイント|Puntos|Punkte|Puan|Очки
Workout logs|السجلات|Entrées|记录数|記録数|Registros|Einträge|Kayıtlar|Записи
Recent training|آخر التمارين|Séances récentes|最近训练|最近のトレ|Entrenos recientes|Letzte Trainings|Son antrenmanlar|Недавние тренировки
No workouts logged yet.|لا توجد تمارين بعد.|Aucune séance.|暂无训练记录。|記録はまだありません。|Aún no hay entrenos.|Noch keine Trainings.|Henüz antrenman yok.|Тренировок пока нет.
Strength Overview|ملخص القوة|Aperçu de la force|力量概览|筋力の概要|Resumen de fuerza|Kraftübersicht|Güç özeti|Обзор силы
Exercises tracked|التمارين المتابعة|Exercices suivis|动作数|種目数|Ejercicios|Übungen|Egzersizler|Упражнения
Personal records|الأرقام القياسية|Records personnels|个人纪录|自己ベスト|Récords|Rekorde|Rekorlar|Рекорды
Total volume|الحجم الكلي|Volume total|总容量|総ボリューム|Volumen total|Gesamtvolumen|Toplam hacim|Общий объём
View full analytics →|كل الإحصاءات ←|Toutes les stats →|查看全部统计 →|すべての統計 →|Ver estadísticas →|Alle Statistiken →|Tüm istatistikler →|Вся статистика →
Log a workout|سجّل تمريناً|Ajouter une séance|记录训练|トレを記録|Registrar entreno|Training erfassen|Antrenman ekle|Новая тренировка
Exercise|التمرين|Exercice|动作|種目|Ejercicio|Übung|Egzersiz|Упражнение
Choose an exercise|اختر تمريناً|Choisir un exercice|选择动作|種目を選択|Elige un ejercicio|Übung wählen|Egzersiz seç|Выберите упражнение
Other - Custom exercise|تمرين آخر|Autre exercice|自定义动作|その他の種目|Otro ejercicio|Eigene Übung|Diğer egzersiz|Другое упражнение
Custom exercise name|اسم التمرين|Nom de l’exercice|动作名称|種目名|Nombre del ejercicio|Name der Übung|Egzersiz adı|Название
Weight (kg)|الوزن (كغ)|Poids (kg)|重量 (kg)|重量 (kg)|Peso (kg)|Gewicht (kg)|Ağırlık (kg)|Вес (кг)
Reps|التكرارات|Répétitions|次数|回数|Repeticiones|Wiederholungen|Tekrar|Повторы
Sets|المجموعات|Séries|组数|セット数|Series|Sätze|Set|Подходы
Save workout|حفظ التمرين|Enregistrer|保存训练|保存|Guardar entreno|Training speichern|Kaydet|Сохранить
Track every session. Build your legacy.|سجّل كل حصة واصنع إنجازك.|Notez chaque séance.|记录每一次训练。|毎回のトレを記録しよう。|Registra cada sesión.|Erfasse jede Einheit.|Her seansı kaydet.|Записывай каждое занятие.
Training history|سجل التمارين|Historique|训练历史|トレ履歴|Historial|Verlauf|Geçmiş|История
Edit|تعديل|Modifier|编辑|編集|Editar|Bearbeiten|Düzenle|Изменить
Delete|حذف|Supprimer|删除|削除|Eliminar|Löschen|Sil|Удалить
+ Log New Performance|+ أداء جديد|+ Nouvelle performance|+ 新增记录|+ 記録を追加|+ Nueva marca|+ Neue Leistung|+ Yeni kayıt|+ Новый результат
Global leaderboard|المتصدرون عالمياً|Classement mondial|全球排行榜|世界ランキング|Clasificación mundial|Weltrangliste|Dünya sıralaması|Мировой рейтинг
Refresh|تحديث|Actualiser|刷新|更新|Actualizar|Aktualisieren|Yenile|Обновить
Strength Analytics|إحصاءات القوة|Analyse de la force|力量分析|筋力分析|Análisis de fuerza|Kraftanalyse|Güç analizi|Анализ силы
Time period|الفترة|Période|时间范围|期間|Periodo|Zeitraum|Dönem|Период
All Exercises|كل التمارين|Tous les exercices|全部动作|全種目|Todos los ejercicios|Alle Übungen|Tüm egzersizler|Все упражнения
Last 7 Days|آخر 7 أيام|7 derniers jours|近7天|過去7日|Últimos 7 días|Letzte 7 Tage|Son 7 gün|7 дней
Last 30 Days|آخر 30 يوماً|30 derniers jours|近30天|過去30日|Últimos 30 días|Letzte 30 Tage|Son 30 gün|30 дней
Last 3 Months|آخر 3 أشهر|3 derniers mois|近3个月|過去3か月|Últimos 3 meses|Letzte 3 Monate|Son 3 ay|3 месяца
Last 12 Months|آخر 12 شهراً|12 derniers mois|近12个月|過去12か月|Últimos 12 meses|Letzte 12 Monate|Son 12 ay|12 месяцев
All Time|كل الوقت|Tout|全部时间|全期間|Todo|Gesamt|Tüm zamanlar|Всё время
Strength Progress|تطور القوة|Progression|力量进步|筋力の推移|Progreso de fuerza|Kraftfortschritt|Güç gelişimi|Прогресс силы
Training Volume|حجم التدريب|Volume d’entraînement|训练容量|トレ量|Volumen de entreno|Trainingsvolumen|Antrenman hacmi|Объём тренировок
Muscle Analytics|إحصاءات العضلات|Muscles|肌群分析|部位分析|Músculos|Muskelanalyse|Kas analizi|Анализ мышц
Muscle Balance|توازن العضلات|Équilibre musculaire|肌群平衡|筋肉バランス|Equilibrio muscular|Muskelbalance|Kas dengesi|Баланс мышц
Weekly Report|التقرير الأسبوعي|Bilan hebdo|周报|週間レポート|Informe semanal|Wochenbericht|Haftalık rapor|Отчёт за неделю
Monthly Report|التقرير الشهري|Bilan mensuel|月报|月間レポート|Informe mensual|Monatsbericht|Aylık rapor|Отчёт за месяц
Weight Progress|تطور الوزن|Évolution du poids|体重变化|体重の推移|Evolución del peso|Gewichtsverlauf|Kilo değişimi|Динамика веса
Weight History|سجل الوزن|Historique du poids|体重记录|体重履歴|Historial de peso|Gewichtseinträge|Kilo geçmişi|История веса
Edit profile|تعديل الملف|Modifier le profil|编辑资料|プロフィール編集|Editar perfil|Profil bearbeiten|Profili düzenle|Изменить профиль
Achievements|الإنجازات|Succès|成就|実績|Logros|Erfolge|Başarılar|Достижения
Account settings|إعدادات الحساب|Paramètres du compte|账户设置|アカウント設定|Ajustes de cuenta|Kontoeinstellungen|Hesap ayarları|Настройки аккаунта
Player username|اسم المستخدم|Pseudo|用户名|ユーザー名|Usuario|Benutzername|Kullanıcı adı|Имя пользователя
Country|البلد|Pays|国家|国|País|Land|Ülke|Страна
Body measurements|قياسات الجسم|Mensurations|身体数据|身体データ|Medidas corporales|Körpermaße|Vücut ölçüleri|Параметры тела
Body Weight (kg)|وزن الجسم (كغ)|Poids corporel (kg)|体重 (kg)|体重 (kg)|Peso corporal (kg)|Körpergewicht (kg)|Vücut ağırlığı (kg)|Вес тела (кг)
Height (cm)|الطول (سم)|Taille (cm)|身高 (cm)|身長 (cm)|Altura (cm)|Größe (cm)|Boy (cm)|Рост (см)
Save changes|حفظ التغييرات|Enregistrer|保存更改|変更を保存|Guardar cambios|Änderungen speichern|Değişiklikleri kaydet|Сохранить изменения
Sign out|تسجيل الخروج|Déconnexion|退出登录|ログアウト|Cerrar sesión|Abmelden|Çıkış yap|Выйти
Sign in|تسجيل الدخول|Connexion|登录|ログイン|Iniciar sesión|Anmelden|Giriş yap|Войти
Create account|إنشاء حساب|Créer un compte|注册|登録|Crear cuenta|Konto erstellen|Hesap oluştur|Создать аккаунт
Continue with Google|المتابعة بحساب Google|Continuer avec Google|使用 Google 登录|Google で続行|Continuar con Google|Weiter mit Google|Google ile devam et|Войти через Google
Player account|حساب اللاعب|Compte joueur|玩家账户|プレイヤー|Cuenta de jugador|Spielerkonto|Oyuncu hesabı|Аккаунт игрока
Email|البريد الإلكتروني|E-mail|邮箱|メール|Correo|E-Mail|E-posta|Эл. почта
Password|كلمة المرور|Mot de passe|密码|パスワード|Contraseña|Passwort|Şifre|Пароль
Signed in|متصل|Connecté|已登录|ログイン中|Conectado|Angemeldet|Giriş yapıldı|Вход выполнен
Not signed in|غير متصل|Non connecté|未登录|未ログイン|Sin sesión|Nicht angemeldet|Giriş yapılmadı|Вход не выполнен
Save|حفظ|Enregistrer|保存|保存|Guardar|Speichern|Kaydet|Сохранить
Cancel|إلغاء|Annuler|取消|キャンセル|Cancelar|Abbrechen|İptal|Отмена
Edit performance|تعديل الأداء|Modifier|编辑记录|記録を編集|Editar marca|Leistung bearbeiten|Kaydı düzenle|Изменить результат
New performance|أداء جديد|Nouvelle performance|新记录|新しい記録|Nueva marca|Neue Leistung|Yeni kayıt|Новый результат
Workout saved on this device.|حُفظ التمرين على الجهاز.|Séance enregistrée.|已保存到本机。|端末に保存しました。|Entreno guardado.|Training gespeichert.|Antrenman kaydedildi.|Тренировка сохранена.
Saved on this device.|حُفظ على الجهاز.|Enregistré.|已保存到本机。|保存しました。|Guardado en el dispositivo.|Auf dem Gerät gespeichert.|Cihaza kaydedildi.|Сохранено на устройстве.
Cloud sync completed successfully.|اكتملت المزامنة.|Synchronisation réussie.|同步成功。|同期しました。|Sincronización completada.|Synchronisiert.|Eşitlendi.|Синхронизировано.
Are you sure you want to delete this performance?|هل تريد حذف هذا السجل؟|Supprimer cette performance ?|确定删除此记录？|この記録を削除しますか？|¿Eliminar este registro?|Diesen Eintrag löschen?|Bu kayıt silinsin mi?|Удалить эту запись?`;
  const map = new Map(D.split('\n').map(r => { const c = r.split('|'); return [c[0].toLowerCase(), c[LANGS.indexOf(lang)]]; }));
  const T = s => map.get(s.trim().toLowerCase()) || s;
  if (lang !== 'en') {
    const nativeConfirm = window.confirm.bind(window);
    window.confirm = m => nativeConfirm(T(m));
  }
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  function translate(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = root.nodeType === 3 ? root : walker.nextNode();
    for (; node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || parent.closest('script,style,.player,#langSelect')) continue;
      // Keep the stored value in English when the visible option text changes.
      if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.value = parent.textContent;
      const key = node.nodeValue.trim();
      if (!key) continue;
      const out = T(key);
      if (out !== key) node.nodeValue = node.nodeValue.replace(key, out);
    }
  }

  const select = document.getElementById('langSelect');
  select.value = lang;
  select.addEventListener('change', () => {
    try { localStorage.setItem('awi_lang', select.value); } catch (e) {}
    location.reload();
  });

  // Shortcut chips for the long Stats page.
  const stats = document.getElementById('analytics');
  const bar = document.createElement('div');
  bar.className = 'jump';
  [...stats.querySelectorAll('h2')].slice(1).forEach(h => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = h.textContent.trim();
    b.addEventListener('click', () => h.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    bar.appendChild(b);
  });
  stats.querySelector('h2').after(bar);

  if (lang === 'en') return;
  translate(document.body);
  new MutationObserver(list => list.forEach(m => {
    if (m.type === 'characterData') translate(m.target);
    else m.addedNodes.forEach(translate);
  })).observe(document.body, { childList: true, characterData: true, subtree: true });
})();
