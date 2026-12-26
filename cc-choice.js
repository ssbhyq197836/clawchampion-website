/* A per-browser preference, never an identifier. This component makes no requests. */
(() => {
  'use strict';
  const key = 'cc_analytics_choice_v1';
  const blocked = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => /^(1|yes)$/i.test(v));
  function readChoice() {
    if (blocked) return 'no';
    try {
      const value = localStorage.getItem(key);
      if (value === 'yes' || value === 'no') return value;
    } catch { /* Storage is optional. */ }
    return 'unset';
  }
  window.ccChoice = readChoice();

  const strings = {
    en: ['Analytics settings', 'We count visits and actions without identifiers. Allow Google Analytics cookies to help us improve the site? Declining also stops our own counts.', 'Allow', 'Decline', 'On', 'Off', 'Your browser’s privacy signal has turned off analytics.', 'Privacy'],
    'zh-Hant': ['統計設定', '我們會彙總瀏覽和操作次數，不使用識別碼。願意允許 Google Analytics 使用 Cookie，幫助我們改善網站嗎？拒絕後，本站的計數也會停止。', '允許', '拒絕', '已開啟', '已關閉', '瀏覽器的隱私設定已關閉統計。', '隱私權政策'],
    'zh-Hans': ['统计设置', '我们会汇总浏览和操作次数，不使用标识符。是否允许 Google Analytics 使用 Cookie，帮助我们改进网站？拒绝后，本站的计数也会停止。', '允许', '拒绝', '已开启', '已关闭', '浏览器的隐私设置已关闭统计。', '隐私政策'],
    ja: ['アクセス解析設定', '識別子を使わずに閲覧数と操作回数を集計します。サイト改善のため Google Analytics の Cookie を許可しますか？拒否すると当サイトの集計も停止します。', '許可', '拒否', 'オン', 'オフ', 'ブラウザのプライバシー設定により解析は無効です。', 'プライバシー'],
    ko: ['분석 설정', '식별자 없이 조회 및 이용 횟수를 집계합니다. 사이트 개선을 위해 Google Analytics 쿠키를 허용할까요? 거부하면 자체 집계도 중단됩니다.', '허용', '거부', '켜짐', '꺼짐', '브라우저의 개인정보 보호 설정에 따라 분석이 꺼졌습니다.', '개인정보 처리방침'],
    es: ['Ajustes de análisis', 'Contamos visitas y acciones sin identificadores. ¿Aceptas las cookies de Google Analytics para mejorar el sitio? Si las rechazas, también dejaremos de contar tus acciones y visitas.', 'Aceptar', 'Rechazar', 'Activado', 'Desactivado', 'La señal de privacidad de tu navegador ha desactivado el análisis.', 'Privacidad'],
    'pt-BR': ['Preferências de análise', 'Contamos visitas e ações sem identificadores. Aceita cookies do Google Analytics para nos ajudar a melhorar o site? Se recusar, nossa contagem também será interrompida.', 'Aceitar', 'Recusar', 'Ativada', 'Desativada', 'O sinal de privacidade do seu navegador desativou a análise.', 'Privacidade'],
    fr: ['Réglages des statistiques', 'Nous comptons les visites et les actions sans identifiant. Autoriser les cookies Google Analytics pour améliorer le site ? En cas de refus, notre propre comptage s’arrête aussi.', 'Accepter', 'Refuser', 'Activées', 'Désactivées', 'Le signal de confidentialité de votre navigateur a désactivé les statistiques.', 'Confidentialité'],
    de: ['Analyse-Einstellungen', 'Wir zählen Besuche und Aktionen ohne Kennungen. Dürfen wir zur Verbesserung der Website Cookies von Google Analytics verwenden? Bei Ablehnung endet auch unsere eigene Zählung.', 'Zulassen', 'Ablehnen', 'Ein', 'Aus', 'Die Datenschutzeinstellung deines Browsers hat die Analyse deaktiviert.', 'Datenschutz'],
    it: ['Preferenze di analisi', 'Contiamo visite e azioni senza identificatori. Accetti i cookie di Google Analytics per aiutarci a migliorare il sito? Se rifiuti, si interrompe anche il nostro conteggio.', 'Accetta', 'Rifiuta', 'Attiva', 'Disattivata', 'Il segnale di privacy del browser ha disattivato l’analisi.', 'Privacy'],
    ar: ['إعدادات التحليلات', 'نحصي الزيارات والتفاعلات دون معرّفات. هل تسمح بملفات تعريف الارتباط من Google Analytics لمساعدتنا في تحسين الموقع؟ إذا رفضت، سيتوقف أيضًا إحصاؤنا للزيارات والتفاعلات.', 'السماح', 'الرفض', 'مفعّلة', 'متوقفة', 'أوقفت إشارة الخصوصية في متصفحك التحليلات.', 'الخصوصية'],
    ru: ['Настройки аналитики', 'Мы считаем посещения и действия без идентификаторов. Разрешить файлы cookie Google Analytics для улучшения сайта? При отказе наш собственный подсчёт также прекратится.', 'Разрешить', 'Отклонить', 'Включена', 'Отключена', 'Настройки конфиденциальности браузера отключили аналитику.', 'Конфиденциальность'],
    tr: ['Analiz ayarları', 'Ziyaret ve işlemleri tanımlayıcı kullanmadan sayıyoruz. Siteyi geliştirmek için Google Analytics çerezlerine izin verir misiniz? Reddederseniz kendi sayımımız da durur.', 'İzin ver', 'Reddet', 'Açık', 'Kapalı', 'Tarayıcınızın gizlilik ayarları analizi kapattı.', 'Gizlilik'],
    id: ['Setelan analitik', 'Kami menghitung kunjungan dan tindakan tanpa pengenal. Izinkan cookie Google Analytics untuk membantu kami meningkatkan situs? Jika Anda menolak, penghitungan kami juga berhenti.', 'Izinkan', 'Tolak', 'Aktif', 'Nonaktif', 'Sinyal privasi browser Anda menonaktifkan analitik.', 'Privasi'],
    th: ['การตั้งค่าการวิเคราะห์', 'เรานับการเข้าชมและการใช้งานโดยไม่ใช้ตัวระบุ อนุญาตให้ใช้คุกกี้ Google Analytics เพื่อช่วยปรับปรุงเว็บไซต์ไหม หากปฏิเสธ เราจะหยุดการนับของเราด้วย', 'อนุญาต', 'ปฏิเสธ', 'เปิด', 'ปิด', 'สัญญาณความเป็นส่วนตัวของเบราว์เซอร์ปิดการวิเคราะห์ไว้', 'ความเป็นส่วนตัว'],
    vi: ['Cài đặt phân tích', 'Chúng tôi đếm lượt truy cập và thao tác mà không dùng mã định danh. Bạn có cho phép dùng cookie Google Analytics để cải thiện trang web không? Nếu từ chối, chúng tôi cũng sẽ ngừng đếm.', 'Cho phép', 'Từ chối', 'Bật', 'Tắt', 'Tín hiệu quyền riêng tư của trình duyệt đã tắt tính năng phân tích.', 'Quyền riêng tư']
  };
  const footer = document.querySelector('footer');
  if (!footer || document.getElementById('cc-settings')) return;
  const lang = document.documentElement.lang;
  const [label, copy, accept, reject, on, off, stop, policy] = strings[lang] || strings.en;
  const style = document.createElement('style');
  style.textContent = `
    #cc-settings{width:min(89%,1040px);margin:0 auto 18px;padding:8px 0;border-block:1px solid #eee5ff29;
      color:#d6d0ed;font:500 14px/1.6 system-ui,sans-serif;text-align:start;overflow-wrap:anywhere}
    #cc-settings button{cursor:pointer;color:#fff;background:#ffffff0d;border:1px solid #ffffff52;border-radius:12px;
      padding:8px 16px;min-height:44px;min-width:0;font:650 14px/1.45 system-ui,sans-serif;overflow-wrap:anywhere}
    #cc-settings button:hover{background:#ffffff1a;border-color:#ffe28b}
    #cc-settings button:focus-visible,#cc-settings a:focus-visible{outline:3px solid #ffe28b;outline-offset:3px}
    #cc-settings #cc-pref{color:#ffe28b;background:transparent;border:none;padding:6px 0;text-align:start}
    #cc-pref::after{content:'⌄';display:inline-block;margin-inline-start:10px}
    #cc-pref[aria-expanded=true]::after{transform:rotate(180deg)}
    #cc-pref:hover{text-decoration:underline}
    #cc-options{display:flex;align-items:center;gap:12px 24px;flex-wrap:wrap;padding-bottom:12px}
    #cc-options[hidden]{display:none}
    #cc-options p{color:inherit;font:inherit;margin:0;flex:1 1 24em}
    #cc-options a{display:inline;color:#fff;font:inherit;text-decoration:underline;text-underline-offset:3px;margin:0}
    #cc-options span{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;flex:0 1 auto;min-width:0}
    @media(max-width:560px){#cc-options span{flex-basis:100%}#cc-options button{padding-inline:6px}}
  `;
  document.head.append(style);
  const box = document.createElement('aside');
  box.id = 'cc-settings';
  box.setAttribute('aria-label', label);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'cc-pref';
  toggle.setAttribute('aria-controls', 'cc-options');
  const panel = document.createElement('div');
  panel.id = 'cc-options';
  const text = document.createElement('p');
  const link = document.createElement('a');
  link.href = 'privacy.html#choices';
  link.textContent = lang === 'en' ? policy : policy + ' (EN)';
  text.append((blocked ? stop : copy) + ' ', link);
  panel.append(text);
  function expand(show) {
    panel.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
  }
  function render() {
    const value = window.ccChoice;
    toggle.textContent = label + (value === 'unset' ? '' : ' · ' + (value === 'yes' ? on : off));
    expand(value === 'unset');
  }
  function update(value) {
    const changed = window.ccChoice !== value;
    window.ccChoice = value;
    render();
    if (changed) window.dispatchEvent(new Event('cc-choice'));
  }
  toggle.addEventListener('click', () => expand(panel.hidden));
  if (!blocked) {
    const actions = document.createElement('span');
    for (const [value, title] of [['yes',accept],['no',reject]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = title;
      button.addEventListener('click', () => {
        try { localStorage.setItem(key, value); } catch { /* Apply on this page only. */ }
        update(value);
        toggle.focus({preventScroll:true});
      });
      actions.append(button);
    }
    panel.append(actions);
    window.addEventListener('storage', e => {
      if (e.key === key || e.key === null) update(readChoice());
    });
    window.addEventListener('pageshow', e => {
      if (e.persisted) update(readChoice());
    });
  }
  render();
  box.append(toggle, panel);
  footer.prepend(box);
})();
