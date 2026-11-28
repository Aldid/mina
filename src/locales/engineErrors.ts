import type { MessageCatalog } from '../lib/i18nTypes';

export const engineErrorMessages: MessageCatalog = {
  'Не удалось запустить модель в этом браузере. Проверь доступность приложения и попробуй ещё раз или открой современный Chrome / Safari.': {
    en: 'The model could not start in this browser. Check that the app is available and try again, or use an up-to-date Chrome or Safari.',
    kk: 'Бұл браузерде модель іске қосылмады. Қолданбаның қолжетімділігін тексеріп, қайталап көр немесе Chrome / Safari браузерінің жаңа нұсқасын аш.',
    'zh-CN': '无法在此浏览器中启动模型。请确认应用可以正常访问后重试，或使用最新版本的 Chrome / Safari。',
    fr: 'Le modèle n’a pas pu démarrer dans ce navigateur. Vérifie que l’application est accessible et réessaie, ou utilise une version récente de Chrome ou Safari.',
    es: 'No se ha podido iniciar el modelo en este navegador. Comprueba que la aplicación esté disponible y vuelve a intentarlo, o utiliza una versión actual de Chrome o Safari.',
  },
  'Не удалось подготовить подсветку.': { en: 'Could not prepare the highlights.', kk: 'Белгілерді дайындау мүмкін болмады.', 'zh-CN': '无法准备标记。', fr: 'Impossible de préparer le repérage.', es: 'No se han podido preparar las marcas.' },
  'Подсветка не загрузилась. Можно перейти к ручным отметкам.': {
    en: 'The highlighting tool did not load. You can add marks manually.', kk: 'Белгілеу құралы жүктелмеді. Белгілерді қолмен қоюға болады.', 'zh-CN': '标记工具未能加载。你可以手动添加标记。', fr: 'L’outil de repérage n’a pas chargé. Tu peux ajouter des repères manuellement.', es: 'La herramienta de marcado no se ha cargado. Puedes añadir marcas manualmente.',
  },
  'Проверка уже идёт или отменена.': { en: 'The check is already running or has been cancelled.', kk: 'Тексеру жүріп жатыр немесе тоқтатылған.', 'zh-CN': '检查正在进行或已取消。', fr: 'La vérification est déjà en cours ou a été annulée.', es: 'La comprobación ya está en curso o se ha cancelado.' },
  'Проверка отменена.': { en: 'Check cancelled.', kk: 'Тексеру тоқтатылды.', 'zh-CN': '检查已取消。', fr: 'Vérification annulée.', es: 'Comprobación cancelada.' },
  'Подсветка заняла слишком долго. Можно отметить участки вручную.': {
    en: 'Highlighting took too long. You can mark areas manually.', kk: 'Белгілеу тым ұзаққа созылды. Аймақтарды қолмен белгілеуге болады.', 'zh-CN': '标记耗时过长。你可以手动标记区域。', fr: 'Le repérage a pris trop de temps. Tu peux marquer les zones manuellement.', es: 'El marcado ha tardado demasiado. Puedes marcar las zonas manualmente.',
  },
  'Не удалось передать кадр модели.': { en: 'Could not pass the image to the model.', kk: 'Кадрды модельге жіберу мүмкін болмады.', 'zh-CN': '无法将图像传递给模型。', fr: 'Impossible de transmettre l’image au modèle.', es: 'No se ha podido pasar la imagen al modelo.' },
  'Подсветка отменена.': { en: 'Highlighting cancelled.', kk: 'Белгілеу тоқтатылды.', 'zh-CN': '标记已取消。', fr: 'Repérage annulé.', es: 'Marcado cancelado.' },
  'Неожиданный формат ответа локальной модели.': { en: 'The on-device model returned an unexpected response format.', kk: 'Құрылғыдағы модель жауабының пішімі күтпеген түрде болды.', 'zh-CN': '设备本地模型返回了非预期格式的响应。', fr: 'Le modèle sur l’appareil a renvoyé une réponse dans un format inattendu.', es: 'El modelo del dispositivo ha devuelto una respuesta con un formato inesperado.' },
  'Не удалось подготовить фото. Выбери другой снимок.': {
    en: 'Could not prepare this photo. Choose another one.', kk: 'Фотоны дайындау мүмкін болмады. Басқа суретті таңда.', 'zh-CN': '无法准备此照片。请选择另一张。', fr: 'Impossible de préparer cette photo. Choisis-en une autre.', es: 'No se ha podido preparar esta foto. Elige otra.',
  },
  'Системный модуль фото не загрузился. Перезапусти или обнови Mina.': {
    en: 'The system photo module did not load. Restart or update Mina.', kk: 'Жүйенің фото модулі жүктелмеді. Mina қолданбасын қайта іске қос немесе жаңарт.', 'zh-CN': '系统照片模块未能加载。请重新启动或更新 Mina。', fr: 'Le module photo du système n’a pas chargé. Redémarre ou mets à jour Mina.', es: 'El módulo de fotos del sistema no se ha cargado. Reinicia o actualiza Mina.',
  },
  'Не удалось открыть фото. Проверь доступ к камере или выбери снимок из медиатеки.': {
    en: 'Could not open the photo. Check camera access or choose a photo from your library.', kk: 'Фотоны ашу мүмкін болмады. Камераға рұқсатты тексер немесе медиатекадан сурет таңда.', 'zh-CN': '无法打开照片。请检查相机权限，或从照片图库中选择照片。', fr: 'Impossible d’ouvrir la photo. Vérifie l’accès à l’appareil photo ou choisis une image dans ta photothèque.', es: 'No se ha podido abrir la foto. Comprueba el acceso a la cámara o elige una foto de tu biblioteca.',
  },
  'Не удалось запустить подсветку на устройстве. Можно отметить участки вручную или попробовать снова.': {
    en: 'Could not start highlighting on this device. You can mark areas manually or try again.', kk: 'Бұл құрылғыда белгілеуді іске қосу мүмкін болмады. Аймақтарды қолмен белгіле немесе қайталап көр.', 'zh-CN': '无法在此设备上启动标记。你可以手动标记区域或重试。', fr: 'Impossible de démarrer le repérage sur cet appareil. Tu peux marquer les zones manuellement ou réessayer.', es: 'No se ha podido iniciar el marcado en este dispositivo. Puedes marcar las zonas manualmente o volver a intentarlo.',
  },
  'Неполный разбор снимка. Попробуй ещё раз.': { en: 'The photo review is incomplete. Try again.', kk: 'Суретті талдау толық емес. Қайталап көр.', 'zh-CN': '照片分析不完整。请重试。', fr: 'L’analyse de la photo est incomplète. Réessaie.', es: 'El análisis de la foto está incompleto. Vuelve a intentarlo.' },
  'Ответ модели не удалось проверить. Попробуй другой снимок.': {
    en: 'Could not validate the model’s response. Try another photo.', kk: 'Модельдің жауабын тексеру мүмкін болмады. Басқа суретті қолданып көр.', 'zh-CN': '无法验证模型的响应。请尝试另一张照片。', fr: 'Impossible de valider la réponse du modèle. Essaie une autre photo.', es: 'No se ha podido validar la respuesta del modelo. Prueba con otra foto.',
  },
  'В разборе повторяются категории.': { en: 'The review contains duplicate categories.', kk: 'Талдауда санаттар қайталанады.', 'zh-CN': '分析中存在重复类别。', fr: 'L’analyse contient des catégories en double.', es: 'El análisis contiene categorías duplicadas.' },
  'Разбор не относится к этому снимку.': { en: 'This review does not belong to this photo.', kk: 'Бұл талдау осы суретке қатысты емес.', 'zh-CN': '此分析不属于这张照片。', fr: 'Cette analyse ne correspond pas à cette photo.', es: 'Este análisis no corresponde a esta foto.' },
  'Этот браузер не поддерживает локальный сканер. Попробуй современный Chrome или Safari.': {
    en: 'This browser does not support the on-device scanner. Try an up-to-date Chrome or Safari.', kk: 'Бұл браузер құрылғыдағы сканерді қолдамайды. Chrome немесе Safari браузерінің жаңа нұсқасын қолданып көр.', 'zh-CN': '此浏览器不支持设备本地扫描。请尝试最新版本的 Chrome 或 Safari。', fr: 'Ce navigateur ne prend pas en charge le scanner sur l’appareil. Essaie une version récente de Chrome ou Safari.', es: 'Este navegador no admite el escáner en el dispositivo. Prueba una versión actual de Chrome o Safari.',
  },
  'Не удалось проверить кадр. Попробуй ещё раз.': { en: 'Could not check the image. Try again.', kk: 'Кадрды тексеру мүмкін болмады. Қайталап көр.', 'zh-CN': '无法检查图像。请重试。', fr: 'Impossible de vérifier l’image. Réessaie.', es: 'No se ha podido comprobar la imagen. Vuelve a intentarlo.' },
  'Сканер не загрузился. Обнови страницу и попробуй ещё раз.': {
    en: 'The scanner did not load. Refresh the page and try again.', kk: 'Сканер жүктелмеді. Бетті жаңартып, қайталап көр.', 'zh-CN': '扫描工具未能加载。请刷新页面后重试。', fr: 'Le scanner n’a pas chargé. Actualise la page et réessaie.', es: 'El escáner no se ha cargado. Actualiza la página y vuelve a intentarlo.',
  },
  'Дождись завершения текущей проверки.': { en: 'Wait for the current check to finish.', kk: 'Ағымдағы тексерудің аяқталуын күт.', 'zh-CN': '请等待当前检查完成。', fr: 'Attends la fin de la vérification en cours.', es: 'Espera a que termine la comprobación actual.' },
  'Загрузка модели заняла слишком долго. Попробуй ещё раз.': {
    en: 'The model took too long to load. Try again.', kk: 'Модельді жүктеу тым ұзаққа созылды. Қайталап көр.', 'zh-CN': '模型加载耗时过长。请重试。', fr: 'Le chargement du modèle a pris trop de temps. Réessaie.', es: 'El modelo ha tardado demasiado en cargarse. Vuelve a intentarlo.',
  },
  'Не удалось передать кадр локальной модели.': { en: 'Could not pass the image to the on-device model.', kk: 'Кадрды құрылғыдағы модельге жіберу мүмкін болмады.', 'zh-CN': '无法将图像传递给设备本地模型。', fr: 'Impossible de transmettre l’image au modèle sur l’appareil.', es: 'No se ha podido pasar la imagen al modelo del dispositivo.' },
  'Нужен подготовленный JPEG-снимок.': { en: 'A prepared JPEG photo is required.', kk: 'Дайындалған JPEG суреті қажет.', 'zh-CN': '需要处理好的 JPEG 照片。', fr: 'Une photo JPEG préparée est nécessaire.', es: 'Se necesita una foto JPEG preparada.' },
  'Снимок должен быть не больше 2 МБ.': { en: 'The photo must be no larger than 2 MB.', kk: 'Суреттің көлемі 2 МБ-тан аспауы керек.', 'zh-CN': '照片大小不能超过 2 MB。', fr: 'La photo ne doit pas dépasser 2 Mo.', es: 'La foto no debe superar los 2 MB.' },
  'Фото не получено.': { en: 'No photo was received.', kk: 'Фото алынбады.', 'zh-CN': '未收到照片。', fr: 'Aucune photo n’a été reçue.', es: 'No se ha recibido ninguna foto.' },
  'Нужен JPEG с короткой стороной от 480 px и длинной до 960 px. Выбери более крупный снимок.': {
    en: 'A JPEG with a short side of at least 480 px and a long side of at most 960 px is required. Choose a larger photo.', kk: 'Қысқа жағы кемінде 480 px, ұзын жағы 960 px-ден аспайтын JPEG қажет. Үлкенірек сурет таңда.', 'zh-CN': '需要短边至少 480 px、长边不超过 960 px 的 JPEG 照片。请选择分辨率更高的照片。', fr: 'Il faut un JPEG dont le petit côté mesure au moins 480 px et le grand côté au plus 960 px. Choisis une photo plus grande.', es: 'Se necesita un JPEG con un lado corto de al menos 480 px y un lado largo de hasta 960 px. Elige una foto más grande.',
  },
  'Пилот доступен только локально.': { en: 'The pilot is only available locally.', kk: 'Сынақ нұсқасы тек жергілікті түрде қолжетімді.', 'zh-CN': '试用版仅限本地使用。', fr: 'Le pilote est disponible uniquement en local.', es: 'La prueba piloto solo está disponible de forma local.' },
  'Нужно отдельное согласие на отправку этого снимка.': {
    en: 'Separate consent is required to send this photo.', kk: 'Бұл суретті жіберуге бөлек келісім қажет.', 'zh-CN': '发送此照片需要单独授权。', fr: 'Un consentement distinct est nécessaire pour envoyer cette photo.', es: 'Se necesita un consentimiento independiente para enviar esta foto.',
  },
  'Расширенный разбор пока не подключён. Фото не отправлено.': {
    en: 'The extended review is not connected yet. The photo has not been sent.', kk: 'Кеңейтілген талдау әлі қосылмаған. Фото жіберілген жоқ.', 'zh-CN': '扩展分析尚未连接。照片未发送。', fr: 'L’analyse approfondie n’est pas encore connectée. La photo n’a pas été envoyée.', es: 'El análisis ampliado aún no está conectado. La foto no se ha enviado.',
  },
  'Не удалось связать запрос со снимком.': { en: 'Could not link the request to the photo.', kk: 'Сұрауды суретпен байланыстыру мүмкін болмады.', 'zh-CN': '无法将请求与照片关联。', fr: 'Impossible d’associer la demande à la photo.', es: 'No se ha podido asociar la solicitud con la foto.' },
  'Подожди минуту перед следующим разбором.': { en: 'Wait a minute before starting another review.', kk: 'Келесі талдауды бастамас бұрын бір минут күт.', 'zh-CN': '请等待一分钟再开始下一次分析。', fr: 'Attends une minute avant de lancer une nouvelle analyse.', es: 'Espera un minuto antes de iniciar otro análisis.' },
  'Лимит сервиса исчерпан или сервис занят. Попробуй позже.': {
    en: 'The service limit has been reached or the service is busy. Try again later.', kk: 'Сервистің лимиті таусылған немесе сервис бос емес. Кейінірек қайталап көр.', 'zh-CN': '服务额度已用完，或服务正忙。请稍后重试。', fr: 'La limite du service est atteinte ou le service est occupé. Réessaie plus tard.', es: 'Se ha alcanzado el límite del servicio o el servicio está ocupado. Vuelve a intentarlo más tarde.',
  },
  'Сервис не вернул разбор. Попробуй позже.': {
    en: 'The service did not return a review. Try again later.', kk: 'Сервис талдау нәтижесін қайтармады. Кейінірек қайталап көр.', 'zh-CN': '服务未返回分析结果。请稍后重试。', fr: 'Le service n’a pas renvoyé d’analyse. Réessaie plus tard.', es: 'El servicio no ha devuelto un análisis. Vuelve a intentarlo más tarde.',
  },
  'Сервис не завершил разбор.': { en: 'The service did not complete the review.', kk: 'Сервис талдауды аяқтамады.', 'zh-CN': '服务未完成分析。', fr: 'Le service n’a pas terminé l’analyse.', es: 'El servicio no ha completado el análisis.' },
  'Неполный ответ сервиса.': { en: 'The service response is incomplete.', kk: 'Сервистің жауабы толық емес.', 'zh-CN': '服务响应不完整。', fr: 'La réponse du service est incomplète.', es: 'La respuesta del servicio está incompleta.' },
  'Ожидание остановлено. Если фото уже передано, обработка у сервиса может продолжаться.': {
    en: 'Waiting stopped. If the photo has already been sent, the service may continue processing it.', kk: 'Күту тоқтатылды. Фото жіберіліп қойған болса, сервис оны өңдеуді жалғастыруы мүмкін.', 'zh-CN': '已停止等待。如果照片已发送，服务可能仍会继续处理。', fr: 'L’attente a été arrêtée. Si la photo a déjà été transmise, le service peut continuer à la traiter.', es: 'Se ha detenido la espera. Si la foto ya se ha enviado, el servicio puede seguir procesándola.',
  },
  'Ответ не удалось проверить. Разбор не создан; попробуй другой снимок.': {
    en: 'Could not validate the response. No review was created; try another photo.', kk: 'Жауапты тексеру мүмкін болмады. Талдау жасалмады; басқа суретті қолданып көр.', 'zh-CN': '无法验证响应。未生成分析；请尝试另一张照片。', fr: 'Impossible de valider la réponse. Aucune analyse n’a été créée ; essaie une autre photo.', es: 'No se ha podido validar la respuesta. No se ha creado ningún análisis; prueba con otra foto.',
  },
  'Снимок не удалось проверить. Выбери его заново.': { en: 'Could not validate the photo. Select it again.', kk: 'Суретті тексеру мүмкін болмады. Оны қайта таңда.', 'zh-CN': '无法验证照片。请重新选择。', fr: 'Impossible de valider la photo. Sélectionne-la à nouveau.', es: 'No se ha podido validar la foto. Vuelve a seleccionarla.' },
  'Данные добавления или анализа фото не удалось проверить. Выбери снимок заново.': {
    en: 'Could not validate the photo’s added-date or analysis data. Select the photo again.', kk: 'Фотоның қосылған уақыты немесе талдау деректерін тексеру мүмкін болмады. Суретті қайта таңда.', 'zh-CN': '无法验证照片的添加时间或分析数据。请重新选择照片。', fr: 'Impossible de valider les données d’ajout ou d’analyse de la photo. Sélectionne-la à nouveau.', es: 'No se han podido validar los datos de incorporación o análisis de la foto. Vuelve a seleccionarla.',
  },
  'Расширенный разбор не удалось проверить. Фото не перезаписано.': {
    en: 'Could not validate the extended review. The photo has not been overwritten.', kk: 'Кеңейтілген талдауды тексеру мүмкін болмады. Фото қайта жазылған жоқ.', 'zh-CN': '无法验证扩展分析。照片未被覆盖。', fr: 'Impossible de valider l’analyse approfondie. La photo n’a pas été remplacée.', es: 'No se ha podido validar el análisis ampliado. La foto no se ha sobrescrito.',
  },
  'Хранилище фото недоступно. Снимок можно просмотреть в этой сессии.': {
    en: 'Photo storage is unavailable. You can view the photo during this session.', kk: 'Фото қоймасы қолжетімсіз. Суретті осы сеанста көруге болады.', 'zh-CN': '照片存储不可用。本次使用期间仍可查看照片。', fr: 'Le stockage des photos est indisponible. Tu peux consulter la photo pendant cette session.', es: 'El almacenamiento de fotos no está disponible. Puedes ver la foto durante esta sesión.',
  },
  'Закрой другие вкладки Mina и попробуй открыть фото снова.': {
    en: 'Close other Mina tabs and try opening the photos again.', kk: 'Mina қолданбасының басқа қойындыларын жауып, фотоларды қайта ашып көр.', 'zh-CN': '请关闭其他 Mina 标签页，然后尝试重新打开照片。', fr: 'Ferme les autres onglets Mina et essaie d’ouvrir les photos à nouveau.', es: 'Cierra las demás pestañas de Mina y vuelve a intentar abrir las fotos.',
  },
  'Не удалось открыть сохранённые фото. Попробуй ещё раз.': {
    en: 'Could not open the saved photos. Try again.', kk: 'Сақталған фотоларды ашу мүмкін болмады. Қайталап көр.', 'zh-CN': '无法打开已保存的照片。请重试。', fr: 'Impossible d’ouvrir les photos enregistrées. Réessaie.', es: 'No se han podido abrir las fotos guardadas. Vuelve a intentarlo.',
  },
  'Сохранённые фото не удалось прочитать. Они не были удалены.': {
    en: 'Could not read the saved photos. They have not been deleted.', kk: 'Сақталған фотоларды оқу мүмкін болмады. Олар жойылған жоқ.', 'zh-CN': '无法读取已保存的照片。它们未被删除。', fr: 'Impossible de lire les photos enregistrées. Elles n’ont pas été supprimées.', es: 'No se han podido leer las fotos guardadas. No se han eliminado.',
  },
  'Не удалось прочитать фото. Попробуй ещё раз.': {
    en: 'Could not read the photo. Try again.', kk: 'Фотоны оқу мүмкін болмады. Қайталап көр.', 'zh-CN': '无法读取照片。请重试。', fr: 'Impossible de lire la photo. Réessaie.', es: 'No se ha podido leer la foto. Vuelve a intentarlo.',
  },
  'Чтение фото прервано. Попробуй ещё раз.': { en: 'Reading the photos was interrupted. Try again.', kk: 'Фотоларды оқу үзілді. Қайталап көр.', 'zh-CN': '照片读取已中断。请重试。', fr: 'La lecture des photos a été interrompue. Réessaie.', es: 'La lectura de las fotos se ha interrumpido. Vuelve a intentarlo.' },
  'Сохранено 20 снимков. Удали один, чтобы добавить новый.': {
    en: 'You have 20 saved photos. Delete one to add a new photo.', kk: '20 сурет сақталған. Жаңа сурет қосу үшін біреуін жой.', 'zh-CN': '已保存 20 张照片。请删除一张后再添加新照片。', fr: 'Tu as 20 photos enregistrées. Supprime-en une pour en ajouter une nouvelle.', es: 'Tienes 20 fotos guardadas. Elimina una para añadir una nueva.',
  },
  'Не удалось сохранить фото. Возможно, на устройстве мало места. Снимок остаётся в этой сессии.': {
    en: 'Could not save the photo. Your device may be low on storage. The photo remains available during this session.', kk: 'Фотоны сақтау мүмкін болмады. Құрылғыда орын аз болуы мүмкін. Сурет осы сеанста қолжетімді болып қалады.', 'zh-CN': '无法保存照片。设备存储空间可能不足。本次使用期间照片仍可查看。', fr: 'Impossible d’enregistrer la photo. L’appareil manque peut-être d’espace. La photo reste disponible pendant cette session.', es: 'No se ha podido guardar la foto. Puede que quede poco espacio en el dispositivo. La foto sigue disponible durante esta sesión.',
  },
  'Фото не удалено. Попробуй ещё раз.': { en: 'The photo was not deleted. Try again.', kk: 'Фото жойылған жоқ. Қайталап көр.', 'zh-CN': '照片未被删除。请重试。', fr: 'La photo n’a pas été supprimée. Réessaie.', es: 'La foto no se ha eliminado. Vuelve a intentarlo.' },
};
