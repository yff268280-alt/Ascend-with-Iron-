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
Are you sure you want to delete this performance?|هل تريد حذف هذا السجل؟|Supprimer cette performance ?|确定删除此记录？|この記録を削除しますか？|¿Eliminar este registro?|Diesen Eintrag löschen?|Bu kayıt silinsin mi?|Удалить эту запись?
Muscle|العضلة|Muscle|肌群|部位|Músculo|Muskel|Kas|Мышца
All|الكل|Tous|全部|すべて|Todos|Alle|Tümü|Все
Chest|الصدر|Pectoraux|胸部|胸|Pecho|Brust|Göğüs|Грудь
Back|الظهر|Dos|背部|背中|Espalda|Rücken|Sırt|Спина
Shoulders|الأكتاف|Épaules|肩部|肩|Hombros|Schultern|Omuz|Плечи
Biceps|البايسبس|Biceps|二头肌|二頭筋|Bíceps|Bizeps|Biseps|Бицепс
Triceps|الترايسبس|Triceps|三头肌|三頭筋|Tríceps|Trizeps|Triseps|Трицепс
Legs|الأرجل|Jambes|腿部|脚|Piernas|Beine|Bacak|Ноги
Quads|الفخذ الأمامي|Quadriceps|股四头肌|大腿四頭筋|Cuádriceps|Quadrizeps|Ön bacak|Квадрицепс
Hamstrings|الفخذ الخلفي|Ischios|腘绳肌|ハムストリング|Isquios|Beinbeuger|Arka bacak|Бицепс бедра
Calves|السمانة|Mollets|小腿|ふくらはぎ|Gemelos|Waden|Baldır|Икры
Glutes|المؤخرة|Fessiers|臀部|臀部|Glúteos|Gesäß|Kalça|Ягодицы
Core|البطن|Abdos|核心|体幹|Abdomen|Rumpf|Karın|Пресс
Current weight|الوزن الحالي|Poids actuel|当前体重|現在の体重|Peso actual|Aktuelles Gewicht|Mevcut kilo|Текущий вес
Weight entries|مرات الوزن|Pesées|称重次数|計量回数|Pesajes|Wiegungen|Tartım|Взвешивания
Muscle groups trained|العضلات المتمرنة|Muscles travaillés|训练肌群|鍛えた部位|Músculos entrenados|Trainierte Muskeln|Çalışan kaslar|Группы мышц
Total logged volume|الحجم المسجل|Volume saisi|记录总量|記録総量|Volumen registrado|Erfasstes Volumen|Kayıtlı hacim|Объём
Top muscle group|أكثر عضلة|Muscle principal|最多肌群|最多部位|Músculo principal|Top-Muskel|En çok kas|Топ-мышца
Push volume|الدفع|Poussée|推|プッシュ|Empuje|Drücken|İtiş|Жим
Pull volume|السحب|Tirage|拉|プル|Tirón|Ziehen|Çekiş|Тяга
Legs volume|الأرجل|Jambes|腿|脚|Piernas|Beine|Bacak|Ноги
Balance|التوازن|Équilibre|平衡|バランス|Equilibrio|Balance|Denge|Баланс
No strength data available yet.|لا توجد بيانات قوة بعد.|Pas encore de données.|暂无力量数据。|データがありません。|Sin datos aún.|Noch keine Daten.|Henüz veri yok.|Данных пока нет.
No volume data available yet.|لا توجد بيانات حجم بعد.|Pas de volume.|暂无容量数据。|データがありません。|Sin volumen aún.|Noch kein Volumen.|Henüz hacim yok.|Нет данных об объёме.
No muscle volume data available yet.|لا توجد بيانات عضلات بعد.|Pas de données musculaires.|暂无肌群数据。|部位データなし。|Sin datos musculares.|Keine Muskeldaten.|Kas verisi yok.|Нет данных по мышцам.
No muscle volume data available for this period.|لا بيانات لهذه الفترة.|Aucune donnée sur la période.|该时段无数据。|この期間はデータなし。|Sin datos en este periodo.|Keine Daten im Zeitraum.|Bu dönemde veri yok.|Нет данных за период.
No muscle breakdown available yet.|لا يوجد تفصيل بعد.|Pas de détail.|暂无明细。|内訳はありません。|Sin desglose.|Keine Aufschlüsselung.|Döküm yok.|Нет разбивки.
Log workouts to see your muscle-group breakdown.|سجّل تمارين لرؤية التفصيل.|Ajoutez des séances pour voir le détail.|记录训练后查看明细。|記録すると内訳が表示されます。|Registra entrenos para ver el desglose.|Trainiere, um Details zu sehen.|Döküm için antrenman ekle.|Добавьте тренировки для разбивки.
Log workouts to see your training distribution.|سجّل تمارين لرؤية التوزيع.|Ajoutez des séances pour la répartition.|记录训练后查看分布。|記録すると配分が表示されます。|Registra entrenos para ver el reparto.|Trainiere, um die Verteilung zu sehen.|Dağılım için antrenman ekle.|Добавьте тренировки для распределения.
No personal records yet.|لا أرقام قياسية بعد.|Aucun record.|暂无纪录。|自己ベストはまだありません。|Sin récords aún.|Noch keine Rekorde.|Henüz rekor yok.|Рекордов пока нет.
No weekly data available yet.|لا بيانات أسبوعية بعد.|Pas de bilan hebdo.|暂无周数据。|週間データなし。|Sin datos semanales.|Keine Wochendaten.|Haftalık veri yok.|Нет недельных данных.
No monthly data available yet.|لا بيانات شهرية بعد.|Pas de bilan mensuel.|暂无月数据。|月間データなし。|Sin datos mensuales.|Keine Monatsdaten.|Aylık veri yok.|Нет месячных данных.
No weight history available yet.|لا يوجد سجل وزن بعد.|Pas d’historique de poids.|暂无体重记录。|体重履歴なし。|Sin historial de peso.|Kein Gewichtsverlauf.|Kilo geçmişi yok.|Нет истории веса.
No weight records yet.|لا يوجد وزن مسجل.|Aucune pesée.|暂无称重。|記録なし。|Sin pesajes.|Keine Einträge.|Kayıt yok.|Записей нет.
Loading leaderboard...|جارٍ التحميل...|Chargement...|加载中…|読み込み中…|Cargando...|Lädt...|Yükleniyor...|Загрузка...
Rankings are based on rank points. Your account must be signed in to appear.|الترتيب حسب النقاط، ويلزم تسجيل الدخول للظهور.|Classement par points. Connexion requise.|按积分排名，需登录才能上榜。|ポイント順。掲載にはログインが必要です。|Ranking por puntos. Requiere sesión.|Nach Punkten. Anmeldung nötig.|Puana göre. Giriş gerekir.|Рейтинг по очкам. Нужен вход.
Player profile|ملف اللاعب|Profil joueur|玩家资料|プレイヤー情報|Perfil de jugador|Spielerprofil|Oyuncu profili|Профиль игрока
Your current rank|رتبتك الحالية|Votre rang|当前段位|現在のランク|Tu rango|Dein Rang|Rütben|Ваш ранг
Body weight|وزن الجسم|Poids|体重|体重|Peso|Gewicht|Kilo|Вес
Height|الطول|Taille|身高|身長|Altura|Größe|Boy|Рост
Your body measurements are private and linked to your account.|قياساتك خاصة ومرتبطة بحسابك.|Vos mensurations sont privées.|身体数据仅自己可见。|身体データは非公開です。|Tus medidas son privadas.|Deine Maße sind privat.|Ölçülerin gizlidir.|Ваши параметры приватны.
Weekly profile changes|تغييرات الأسبوع|Changements hebdo|本周修改次数|週の変更回数|Cambios semanales|Änderungen pro Woche|Haftalık değişiklik|Изменения за неделю
Session|الجلسة|Session|会话|セッション|Sesión|Sitzung|Oturum|Сеанс
Install ASCEND WITH IRON|ثبّت التطبيق|Installer l’appli|安装应用|アプリを追加|Instalar app|App installieren|Uygulamayı yükle|Установить
Train smart. Progress honestly.|تمرّن بذكاء وتقدّم بصدق.|Entraînez-vous malin.|科学训练，踏实进步。|賢く鍛え、着実に。|Entrena con cabeza.|Trainiere klug.|Akıllı çalış.|Тренируйся с умом.
Log your first workout.|سجّل أول تمرين.|Première séance.|记录首次训练。|最初のトレを記録。|Registra tu primer entreno.|Erstes Training erfassen.|İlk antrenmanını ekle.|Первая тренировка.
Log 10 workouts.|سجّل 10 تمارين.|10 séances.|记录10次训练。|10回記録。|10 entrenos.|10 Trainings.|10 antrenman.|10 тренировок.
Log 25 workouts.|سجّل 25 تمريناً.|25 séances.|记录25次训练。|25回記録。|25 entrenos.|25 Trainings.|25 antrenman.|25 тренировок.
Log 50 workouts.|سجّل 50 تمريناً.|50 séances.|记录50次训练。|50回記録。|50 entrenos.|50 Trainings.|50 antrenman.|50 тренировок.
Log 100 workouts.|سجّل 100 تمرين.|100 séances.|记录100次训练。|100回記録。|100 entrenos.|100 Trainings.|100 antrenman.|100 тренировок.
Profile and measurements saved successfully.|تم حفظ الملف.|Profil enregistré.|资料已保存。|保存しました。|Perfil guardado.|Profil gespeichert.|Profil kaydedildi.|Профиль сохранён.
Enter valid weight (0-500) and reps.|أدخل وزناً (0-500) وتكرارات صحيحة.|Poids (0-500) et répétitions valides.|请输入有效重量(0-500)和次数。|重量(0-500)と回数を入力。|Peso (0-500) y repeticiones válidos.|Gültiges Gewicht (0-500) eingeben.|Geçerli ağırlık (0-500) gir.|Введите вес (0-500) и повторы.
Enter your email and password.|أدخل البريد وكلمة المرور.|E-mail et mot de passe.|请输入邮箱和密码。|メールとパスワードを入力。|Introduce correo y contraseña.|E-Mail und Passwort eingeben.|E-posta ve şifre gir.|Введите почту и пароль.
Check your email to confirm your account.|تحقق من بريدك لتأكيد الحساب.|Confirmez via votre e-mail.|请查收邮件确认账户。|確認メールをご覧ください。|Confirma desde tu correo.|Bitte E-Mail bestätigen.|E-postanı onayla.|Подтвердите по почте.
Saved on this device. Will sync when the connection works.|حُفظ على الجهاز وسيُزامن عند عودة الاتصال.|Enregistré, synchro plus tard.|已本地保存，联网后同步。|保存済み。接続後に同期。|Guardado; se sincronizará.|Gespeichert, Sync folgt.|Kaydedildi, sonra eşitlenecek.|Сохранено, синхронизируется позже.
Delete account|حذف الحساب|Supprimer le compte|删除账户|アカウント削除|Eliminar cuenta|Konto löschen|Hesabı sil|Удалить аккаунт
Privacy policy|سياسة الخصوصية|Confidentialité|隐私政策|プライバシー|Privacidad|Datenschutz|Gizlilik|Конфиденциальность
Delete your account and all your data? This cannot be undone.|هل تحذف حسابك وكل بياناتك؟ لا يمكن التراجع.|Supprimer votre compte et vos données ? Action irréversible.|删除账户及全部数据？无法撤销。|アカウントと全データを削除しますか？元に戻せません。|¿Eliminar tu cuenta y datos? No se puede deshacer.|Konto und alle Daten löschen? Unwiderruflich.|Hesap ve tüm veriler silinsin mi? Geri alınamaz.|Удалить аккаунт и все данные? Это необратимо.
Could not delete the account. Try again.|تعذّر حذف الحساب. حاول مجدداً.|Échec de la suppression.|删除失败，请重试。|削除できませんでした。|No se pudo eliminar.|Löschen fehlgeschlagen.|Silinemedi.|Не удалось удалить.
Last time|آخر مرة|Dernière fois|上次|前回|Última vez|Zuletzt|Son sefer|В прошлый раз
Rest timer|مؤقت الراحة|Repos|休息计时|休憩タイマー|Descanso|Pausentimer|Dinlenme|Таймер отдыха
Stop|إيقاف|Arrêter|停止|停止|Parar|Stopp|Durdur|Стоп
Chat|دردشة|Discuter|聊天|チャット|Chat|Chat|Sohbet|Чат
Close|إغلاق|Fermer|关闭|閉じる|Cerrar|Schließen|Kapat|Закрыть
Add friend|إضافة صديق|Ajouter|添加好友|友達追加|Añadir|Hinzufügen|Ekle|Добавить
Back|رجوع|Retour|返回|戻る|Atrás|Zurück|Geri|Назад
Send|إرسال|Envoyer|发送|送信|Enviar|Senden|Gönder|Отправить
Accept|قبول|Accepter|接受|承認|Aceptar|Annehmen|Kabul et|Принять
Pending|بانتظار القبول|En attente|待接受|承認待ち|Pendiente|Ausstehend|Bekliyor|Ожидает
Block|حظر|Bloquer|屏蔽|ブロック|Bloquear|Blockieren|Engelle|Блок
Block this user?|هل تحظر هذا المستخدم؟|Bloquer cet utilisateur ?|屏蔽此用户？|ブロックしますか？|¿Bloquear usuario?|Nutzer blockieren?|Engellensin mi?|Заблокировать?
Request sent.|أُرسل الطلب.|Demande envoyée.|请求已发送。|申請しました。|Solicitud enviada.|Anfrage gesendet.|İstek gönderildi.|Запрос отправлен.
User not found.|المستخدم غير موجود.|Introuvable.|未找到用户。|見つかりません。|No encontrado.|Nicht gefunden.|Bulunamadı.|Не найден.
Sign in to chat.|سجّل الدخول للدردشة.|Connectez-vous.|请先登录。|ログインしてください。|Inicia sesión.|Bitte anmelden.|Giriş yap.|Войдите.
Message not sent.|لم تُرسل الرسالة.|Message non envoyé.|发送失败。|送信できません。|No enviado.|Nicht gesendet.|Gönderilemedi.|Не отправлено.
Chat is unavailable. Check your connection.|الدردشة غير متاحة، تحقق من الاتصال.|Chat indisponible.|聊天不可用。|チャットを利用できません。|Chat no disponible.|Chat nicht verfügbar.|Sohbet kullanılamıyor.|Чат недоступен.
Blocked|محظور|Bloqué|已屏蔽|ブロック中|Bloqueado|Blockiert|Engelli|Заблокирован
Unblock|فك الحظر|Débloquer|解除屏蔽|ブロック解除|Desbloquear|Entsperren|Engeli kaldır|Разблокировать`;
  const map = new Map(D.split('\n').map(r => { const c = r.split('|'); return [c[0].toLowerCase(), c[LANGS.indexOf(lang)]]; }));
  const words = { kg: ['كغ','kg','公斤','kg','kg','kg','kg','кг'], reps: ['تكرار','rép.','次','回','reps','Wdh.','tekrar','повт.'],
    'performance records': ['سجلات','performances','条记录','件の記録','registros','Einträge','kayıt','записей'],
    'Latest:': ['الأخير:','Dernier :','最新：','最新：','Último:','Zuletzt:','Son:','Последний:'] };
  const T = s => {
    const hit = map.get(s.trim().replace(/\s+/g, ' ').toLowerCase());
    if (hit) return hit;
    if (lang === 'en' || !/\d/.test(s)) return s;
    return s.replace(/performance records|Latest:|\bkg\b|\breps\b/g, w => words[w][LANGS.indexOf(lang) - 1]);
  };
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

  const pick = document.getElementById('exerciseSelect');
  const filter = document.getElementById('muscleFilter');
  const groups = [...pick.querySelectorAll('optgroup')];
  const other = pick.querySelector('option[value="OTHER"]');
  groups.forEach(g => filter.add(new Option(g.label, g.label)));
  filter.addEventListener('change', () => {
    groups.forEach(g => g.remove());
    groups.filter(g => !filter.value || g.dataset.key === filter.value).forEach(g => pick.insertBefore(g, other));
    pick.value = '';
    pick.dispatchEvent(new Event('change'));
  });
  groups.forEach(g => { g.dataset.key = g.label; g.label = T(g.label); });

  if (lang === 'en') return;
  translate(document.body);
  new MutationObserver(list => list.forEach(m => {
    if (m.type === 'characterData') translate(m.target);
    else m.addedNodes.forEach(translate);
  })).observe(document.body, { childList: true, characterData: true, subtree: true });
})();
