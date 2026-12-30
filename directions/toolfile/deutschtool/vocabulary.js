// Keep IDs stable when changing translations. Only singular nouns get an article.
const GermanVocabulary = (() => {
  const words = [];
  function group(name, source, rows) {
    for (const [id, de, article, plural, zh, en, example] of rows) {
      words.push({id, de, article, plural, zh, en, example, source, group:name,
        active: words.length < 30, favorite:false});
    }
  }
  group('专业与模块', '德语笔记 · 高校专业', [
    ['studiengang','Studiengang','der','Studiengänge','专业、学位项目','degree programme','Der Studiengang beginnt im Oktober.'],
    ['modul','Modul','das','Module','课程模块','module','Dieses Modul umfasst zwei Kurse.'],
    ['forschung','Forschung','die','','科研、研究','research','Das Institut verbindet Forschung und Lehre.'],
    ['studium','Studium','das','','大学学业、就读','university studies','Nach dem Studium möchte ich in Berlin arbeiten.'],
    ['informatik','Informatik','die','','计算机科学','computer science','Ich studiere Informatik in München.'],
    ['angebot','Studienangebot','das','Studienangebote','开设的专业与课程','study programmes on offer','Das Studienangebot umfasst auch Informatik.'],
    ['pflicht','Pflichtmodule Informatik und Mathematik','','','计算机科学和数学的必修模块','compulsory modules in computer science and mathematics','Im Studienplan steht „Pflichtmodule Informatik und Mathematik“.'],
    ['wahl','Wahlmodule Informatik','','','计算机科学选修模块','elective modules in computer science','Unter „Wahlmodule Informatik“ finde ich den Kurs.'],
    ['anwendung','Anwendungsfach','das','Anwendungsfächer','应用学科、专业应用方向','application subject','Ich wähle Medizin als Anwendungsfach.'],
    ['grundlagen','überfachliche Grundlagen','','','跨学科基础知识','interdisciplinary fundamentals','Im ersten Semester lernen wir überfachliche Grundlagen.']
  ]);
  group('申请与截止日期', '高校阅读 · 申请材料', [
    ['frist','Bewerbungsfrist','die','Bewerbungsfristen','申请期限','application period','Die Bewerbungsfrist endet am Freitag.'],
    ['bewerbung','Bewerbung','die','Bewerbungen','申请、申请材料','application','Ich schicke meine Bewerbung heute ab.'],
    ['antrag','Antrag','der','Anträge','申请书、正式申请','formal application','Bitte unterschreiben Sie den Antrag.'],
    ['nachweis','Nachweis','der','Nachweise','证明、凭证','proof','Ein Nachweis über die Sprachkenntnisse fehlt.'],
    ['zeugnis','Zeugnis','das','Zeugnisse','证书、成绩单','certificate or school report','Ich lade mein Zeugnis hoch.'],
    ['zulassung','Zulassung','die','Zulassungen','录取、入学许可','admission','Die Zulassung ist per Post gekommen.'],
    ['unterlagen','Unterlagen','','','文件、材料（复数）','documents','Sind meine Unterlagen vollständig?'],
    ['uebersetzung','Übersetzung','die','Übersetzungen','翻译、译文','translation','Ich brauche eine beglaubigte Übersetzung.'],
    ['voraussetzung','Voraussetzung','die','Voraussetzungen','前提、必要条件','requirement','Welche Voraussetzungen muss ich erfüllen?'],
    ['bewerben','sich bewerben um','','','申请、争取（接第四格）','to apply for','Ich bewerbe mich um einen Studienplatz.']
  ]);
  group('课程与考试', '德语笔记 · 校园学习', [
    ['vorlesung','Vorlesung','die','Vorlesungen','讲授课、大课','lecture','Die Vorlesung beginnt um neun Uhr.'],
    ['seminar','Seminar und Praktikum','','','研讨课与实习、实践课','seminar and practical training','Seminar und Praktikum gehören zum Modul.'],
    ['pruefung','Prüfung','die','Prüfungen','考试','exam','Die Prüfung findet morgen statt.'],
    ['arbeit','Abschlussarbeit','die','Abschlussarbeiten','毕业论文','final thesis','Ich schreibe meine Abschlussarbeit auf Deutsch.'],
    ['semester','Semester','das','Semester','学期','semester','Das Semester beginnt im April.'],
    ['stunde','Stundenplan','der','Stundenpläne','课程表','timetable','Mein Stundenplan hat sich geändert.'],
    ['punkt','Leistungspunkt','der','Leistungspunkte','学分','credit point','Für diesen Kurs bekomme ich fünf Leistungspunkte.'],
    ['uebung','Übung','die','Übungen','练习、习题课','exercise or tutorial','In der Übung lösen wir Aufgaben.'],
    ['note','Note','die','Noten','分数、成绩','grade','Die Noten stehen im Portal.'],
    ['lernen','lebenslanges Lernen','','','终身学习','lifelong learning','Die Hochschule fördert lebenslanges Lernen.']
  ]);
  group('高校网站与学科', '德语笔记 · 网页导航与学科', [
    ['aktuell','Aktuelles','','','最新动态、新闻资讯','news','Unter „Aktuelles“ stehen die neuen Termine.'],
    ['innovation','Innovation','die','Innovationen','创新','innovation','Die Universität fördert Innovationen.'],
    ['community','Community','die','Communitys','社群、社区','community','Die Community trifft sich jeden Monat.'],
    ['ueber','über','','','关于','about','Hier steht etwas über die Fakultät.'],
    ['uebersicht','zur Übersicht','','','返回概览','back to overview','Klicken Sie auf „Zur Übersicht“.'],
    ['ingenieur','Ingenieurwissenschaften','','','工程科学（复数）','engineering sciences','Sie interessiert sich für Ingenieurwissenschaften.'],
    ['natur','Naturwissenschaften','','','自然科学（复数）','natural sciences','Physik gehört zu den Naturwissenschaften.'],
    ['leben','Lebenswissenschaften','','','生命科学（复数）','life sciences','Er arbeitet im Bereich der Lebenswissenschaften.'],
    ['medizin','Medizin','die','','医学','medicine','Lea studiert Medizin.'],
    ['sozial','Sozialwissenschaften','','','社会科学（复数）','social sciences','Sie studiert Sozialwissenschaften.'],
    ['wirtschaft','Wirtschaftswissenschaften','','','经济学科（复数）','economic sciences','Er studiert Wirtschaftswissenschaften.'],
    ['politik','Politikwissenschaften','','','政治学（复数形式）','political science','Sie hat Politikwissenschaften studiert.']
  ]);
  group('日常生活', '原三语词卡', [
    ['katze','Katze','die','Katzen','猫、小猫','cat','Die Katze schläft auf dem Sofa.']
  ]);
  return words;
})();
