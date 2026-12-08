-- Every accredited Palestinian higher-education institution, so the alumni form and the import
-- can name any home institution, not only the ten the demo started with.
--
-- Source: Ministry of Higher Education list of universities, university colleges and intermediate
-- colleges (https://www.mohe.pna.ps/Higher-Education/Institutions/Universities, checked 2026-12-08):
-- 21 + 19 + 16 = 56 institutions. The list is kept in scripts/generate_demo_data.py as well, for
-- demo mode; src/backend/institutions.test.ts checks that both say the same.
--
-- Safe to run on a database that already has some of them: rows whose English name exists are
-- skipped, and only inserted rows take an id, so a fresh database gets ids 1-56 in this order.

insert into public.universities (name_en, name_ar, city, aliases)
select v.name_en, v.name_ar, v.city, v.aliases
from (values
  (1, 'An-Najah National University', 'جامعة النجاح الوطنية', 'Nablus', array['An-Najah', 'Najah', 'جامعة النجاح', 'النجاح']::text[]),
  (2, 'Birzeit University', 'جامعة بيرزيت', 'Birzeit', array['BZU', 'Birzeit Univ.', 'بيرزيت']::text[]),
  (3, 'Palestine Polytechnic University', 'جامعة بوليتكنك فلسطين', 'Hebron', array['PPU', 'Polytechnic', 'بوليتكنك فلسطين', 'البوليتكنك']::text[]),
  (4, 'Hebron University', 'جامعة الخليل', 'Hebron', array['HU', 'الخليل']::text[]),
  (5, 'Al-Quds University', 'جامعة القدس', 'Abu Dis', array['AQU', 'Al Quds University', 'القدس']::text[]),
  (6, 'Bethlehem University', 'جامعة بيت لحم', 'Bethlehem', array['BU', 'بيت لحم']::text[]),
  (7, 'Arab American University', 'الجامعة العربية الأمريكية', 'Jenin', array['AAUP', 'AAU', 'العربية الأمريكية']::text[]),
  (8, 'Palestine Technical University - Kadoorie', 'جامعة فلسطين التقنية - خضوري', 'Tulkarm', array['PTUK', 'Kadoorie', 'خضوري']::text[]),
  (9, 'Islamic University of Gaza', 'الجامعة الإسلامية بغزة', 'Gaza', array['IUG', 'الجامعة الإسلامية']::text[]),
  (10, 'Al-Azhar University - Gaza', 'جامعة الأزهر - غزة', 'Gaza', array['Al-Azhar', 'الأزهر']::text[]),
  (11, 'Al-Aqsa University', 'جامعة الأقصى', 'Gaza', array['الأقصى']::text[]),
  (12, 'Gaza University', 'جامعة غزة', 'Gaza', array['GU']::text[]),
  (13, 'University of Palestine', 'جامعة فلسطين', 'Gaza', array['UP', 'Palestine University']::text[]),
  (14, 'Palestine Ahliya University', 'جامعة فلسطين الأهلية', 'Bethlehem', array['PAU', 'Ahliya', 'الأهلية']::text[]),
  (15, 'Al-Quds Open University', 'جامعة القدس المفتوحة', 'Ramallah', array['QOU', 'القدس المفتوحة']::text[]),
  (16, 'Arab Open University - Palestine', 'الجامعة العربية المفتوحة - فلسطين', null, array['AOU', 'Arab Open University', 'العربية المفتوحة']::text[]),
  (17, 'Al-Istiqlal University', 'جامعة الاستقلال', 'Jericho', array['Istiqlal', 'الاستقلال']::text[]),
  (18, 'Israa University', 'جامعة الإسراء', 'Gaza', array['Al-Isra University', 'الإسراء']::text[]),
  (19, 'Al-Zaytoonah University of Science and Technology', 'جامعة الزيتونة للعلوم والتكنولوجيا', 'Salfit', array['ZUST', 'Al-Zaytuna University', 'الزيتونة']::text[]),
  (20, 'Dar Al-Kalima University', 'جامعة دار الكلمة للفنون والثقافة', 'Bethlehem', array['Dar al-Kalima', 'جامعة دار الكلمة', 'دار الكلمة']::text[]),
  (21, 'Nablus University for Vocational and Technical Education', 'جامعة نابلس للتعليم المهني والتقني', 'Nablus', array['NUVTE', 'Nablus Technical University']::text[]),
  (22, 'Palestine Technical College - Deir al-Balah', 'كلية فلسطين التقنية - دير البلح', 'Deir al-Balah', array['Palestine Technical College', 'كلية فلسطين التقنية']::text[]),
  (23, 'University College of Educational Sciences (UNRWA)', 'الكلية الجامعية للعلوم التربوية', 'Ramallah', array['FESA', 'Faculty of Educational Sciences and Arts']::text[]),
  (24, 'Palestine College of Nursing - Khan Younis', 'كلية فلسطين للتمريض - خان يونس', 'Khan Younis', array['Palestine College of Nursing', 'كلية فلسطين للتمريض']::text[]),
  (25, 'Bethlehem Bible College', 'كلية بيت لحم للكتاب المقدس', 'Bethlehem', array[]::text[]),
  (26, 'University College of Applied Sciences', 'الكلية الجامعية للعلوم التطبيقية', 'Gaza', array['UCAS']::text[]),
  (27, 'Modern University College', 'الكلية العصرية الجامعية', 'Ramallah', array['MUC', 'الكلية العصرية']::text[]),
  (28, 'Makassed University College', 'كلية المقاصد الجامعية', 'Jerusalem', array['Al-Makassed University College']::text[]),
  (29, 'Latin Patriarchate Seminary - Beit Jala', 'المعهد الإكليريكي لبطريركية اللاتين', 'Beit Jala', array['Latin Patriarchate Seminary']::text[]),
  (30, 'Capacity Development College', 'كلية تنمية القدرات', 'Khan Younis', array['College of Ability Development']::text[]),
  (31, 'University College of Science and Technology - Khan Younis', 'الكلية الجامعية للعلوم والتكنولوجيا - خان يونس', 'Khan Younis', array['University College of Science and Technology']::text[]),
  (32, 'College of Islamic Sciences - Al-Dhahiriya', 'كلية العلوم الإسلامية - الظاهرية', 'Al-Dhahiriya', array[]::text[]),
  (33, 'Al-Ummah University College', 'كلية الأمة الجامعية', 'Jerusalem', array['Al-Umma College', 'كلية الأمة']::text[]),
  (34, 'Rawdah University College', 'كلية الروضة', 'Nablus', array['Al-Rawdah College', 'كلية الروضة الجامعية']::text[]),
  (35, 'College of Islamic Sciences and Studies - Qalqilya', 'كلية العلوم والدراسات الإسلامية - قلقيلية', 'Qalqilya', array[]::text[]),
  (36, 'College of Islamic Da''wa - Gaza', 'كلية الدعوة الإسلامية - غزة', 'Gaza', array[]::text[]),
  (37, 'Wajdi Nihad Abu Gharbieh College', 'كلية وجدي نهاد أبو غربية', null, array[]::text[]),
  (38, 'Smart University College for Modern Education', 'الكلية الذكية الجامعية للتعليم الحديث', 'Hebron', array['Smart University College']::text[]),
  (39, 'Arab College of Applied Sciences', 'الكلية العربية للعلوم التطبيقية', null, array[]::text[]),
  (40, 'International University College of Science and Health', 'الكلية الدولية الجامعية للعلوم والصحة', null, array[]::text[]),
  (41, 'Ibrahimieh Community College', 'كلية المجتمع الإبراهيمية', 'Jerusalem', array['Ibrahimieh College', 'الكلية الإبراهيمية']::text[]),
  (42, 'Community Health College', 'كلية صحة المجتمع', null, array[]::text[]),
  (43, 'In''ash El-Usra College', 'كلية إنعاش الأسرة', 'Al-Bireh', array[]::text[]),
  (44, 'Hebron Nursing College', 'كلية الخليل للتمريض', 'Hebron', array[]::text[]),
  (45, 'Hisham Hijjawi College of Technology', 'كلية هشام حجاوي التكنولوجية', 'Nablus', array['Hijjawi College']::text[]),
  (46, 'An-Najah Community College', 'كلية مجتمع النجاح الوطنية', 'Nablus', array['كلية مجتمع النجاح']::text[]),
  (47, 'Al-Hajja Andaleeb Al-Amad College for Nursing and Midwifery', 'كلية الحاجة عندليب العمد', 'Nablus', array['Andaleeb Al-Amad College']::text[]),
  (48, 'Al-Azhar College of Intermediate Studies', 'كلية الدراسات المتوسطة - الأزهر', 'Gaza', array[]::text[]),
  (49, 'Al-Aqsa Community College for Intermediate Studies', 'كلية مجتمع الأقصى للدراسات المتوسطة', 'Gaza', array[]::text[]),
  (50, 'Gaza Community College for Tourism Studies', 'كلية مجتمع غزة للدراسات السياحية', 'Gaza', array[]::text[]),
  (51, 'Gaza Training College (UNRWA)', 'كلية مجتمع غزة - الوكالة', 'Gaza', array['Gaza Training Centre']::text[]),
  (52, 'College of Educational Sciences - Al-Tireh (UNRWA)', 'كلية العلوم التربوية - الطيرة', 'Ramallah', array['Ramallah Women''s Training Centre', 'RWTC']::text[]),
  (53, 'Khan Younis Training College (UNRWA)', 'كلية تدريب خان يونس', 'Khan Younis', array['KYTC', 'Khan Younis Training College']::text[]),
  (54, 'Talitha Kumi Community College', 'كلية مجتمع طاليتا قومي', 'Beit Jala', array[]::text[]),
  (55, 'Caritas Hospital Nursing College', 'كلية التمريض - مستشفى الكاريتاس', null, array[]::text[]),
  (56, 'Yabous College - Jenin', 'كلية يبوس - جنين', 'Jenin', array['كلية يبوس']::text[])
) as v (position, name_en, name_ar, city, aliases)
where not exists (select 1 from public.universities u where u.name_en = v.name_en)
order by v.position;
