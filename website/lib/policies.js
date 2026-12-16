// Policy pages. Bracketed [À FOURNIR] / [يُضاف لاحقًا] parts must be completed by the owner
// (and reviewed by a Tunisian legal specialist) before taking orders.
export const POLICY_SLUGS = ['shipping', 'returns', 'privacy', 'terms'];

export const POLICIES = {
  shipping: {
    fr: [
      ['Zones et transporteur', 'Transporteur : [À FOURNIR]. Zones desservies : [À FOURNIR]. Les frais de livraison affichés au panier sont ceux confirmés par la boutique.'],
      ['Délais', 'Délai estimé : [À FOURNIR]. Nous vous appelons pour confirmer chaque commande avant l’expédition.'],
      ['Emballage discret', 'Les colis sont préparés de façon discrète, sans mention du contenu sur l’extérieur [à confirmer].'],
    ],
    ar: [
      ['المناطق والناقل', 'الناقل: [يُضاف لاحقًا]. المناطق المشمولة: [يُضاف لاحقًا]. مصاريف التوصيل المعروضة في السلّة هي التي يؤكّدها المتجر.'],
      ['الآجال', 'الأجل التقديري: [يُضاف لاحقًا]. نتّصل بكِ لتأكيد كلّ طلب قبل الإرسال.'],
      ['تغليف كتوم', 'تُجهَّز الطرود بشكل كتوم، دون ذكر المحتوى على الخارج [في انتظار التأكيد].'],
    ],
  },
  returns: {
    fr: [
      ['Produits non ouverts', 'Conditions et délai de retour : [À FOURNIR — à valider selon le droit tunisien de la consommation].'],
      ['Produits ouverts (hygiène)', 'Pour des raisons d’hygiène, les produits ouverts ou utilisés : [CONDITIONS À FOURNIR].'],
      ['Produit endommagé ou erreur', 'Contactez-nous dans un délai de [À FOURNIR] avec votre référence de commande ; nous trouverons une solution.'],
      ['Remboursement', 'Mode et délai de remboursement : [À FOURNIR].'],
    ],
    ar: [
      ['المنتجات غير المفتوحة', 'شروط وأجل الإرجاع: [يُضاف لاحقًا — وفق قانون حماية المستهلك التونسي].'],
      ['المنتجات المفتوحة (لأسباب صحية)', 'المنتجات المفتوحة أو المستعملة: [الشروط تُضاف لاحقًا].'],
      ['منتج تالف أو خطأ', 'اتصلي بنا في أجل [يُضاف لاحقًا] مع مرجع الطلب، وسنجد حلًّا.'],
      ['الاسترداد', 'طريقة وأجل الاسترداد: [يُضاف لاحقًا].'],
    ],
  },
  privacy: {
    fr: [
      ['Données collectées', 'Lors d’une commande : nom, téléphone, gouvernorat, ville, adresse et note de livraison. Via le formulaire de contact : nom, téléphone ou e-mail et message. Votre panier est conservé uniquement dans votre navigateur.'],
      ['Utilisation', 'Ces données servent uniquement à traiter, confirmer et livrer votre commande, ou à répondre à votre message. Elles ne sont ni vendues ni louées.'],
      ['Partage', 'Le transporteur reçoit les informations nécessaires à la livraison. Hébergement et base de données : [PRESTATAIRES À FOURNIR].'],
      ['Paiement', 'Aucune donnée de carte bancaire n’est saisie ni enregistrée sur ce site.'],
      ['Cookies et mesure d’audience', 'Ce site n’utilise pas de cookies publicitaires ni d’outils de mesure d’audience. Seul un cookie technique sécurise l’espace d’administration.'],
      ['Vos droits', 'Pour consulter, corriger ou supprimer vos données : [CONTACT À FOURNIR]. Responsable du traitement : [ENTITÉ LÉGALE À FOURNIR]. Conformité INPDP : [à vérifier].'],
    ],
    ar: [
      ['البيانات التي نجمعها', 'عند الطلب: الاسم، الهاتف، الولاية، المدينة، العنوان وملاحظة التوصيل. عبر نموذج الاتصال: الاسم، الهاتف أو البريد والرسالة. تُحفظ سلّتكِ في متصفّحكِ فقط.'],
      ['الاستعمال', 'تُستعمل هذه البيانات فقط لمعالجة طلبكِ وتأكيده وتوصيله، أو للردّ على رسالتكِ. لا تُباع ولا تُؤجَّر.'],
      ['المشاركة', 'يتلقّى الناقل المعلومات اللازمة للتوصيل. الاستضافة وقاعدة البيانات: [يُضاف لاحقًا].'],
      ['الدفع', 'لا تُدخل ولا تُسجَّل أيّ بيانات بطاقة بنكية على هذا الموقع.'],
      ['الكوكيز وقياس الجمهور', 'لا يستعمل الموقع كوكيز إشهارية ولا أدوات قياس جمهور. فقط كوكي تقني لحماية فضاء الإدارة.'],
      ['حقوقكِ', 'للاطّلاع على بياناتكِ أو تصحيحها أو حذفها: [يُضاف لاحقًا]. المسؤول عن المعالجة: [الكيان القانوني يُضاف لاحقًا].'],
    ],
  },
  terms: {
    fr: [
      ['Vendeur', 'LUMA — [ENTITÉ LÉGALE, ADRESSE, MATRICULE FISCAL À FOURNIR].'],
      ['Produits', 'Produits cosmétiques. Lisez la fiche produit, les zones d’utilisation et les précautions avant usage. Les visuels actuels sont des rendus de concept.'],
      ['Prix', 'Prix en dinars tunisiens (DT), tels qu’affichés au moment de la commande. Les frais de livraison sont indiqués avant confirmation.'],
      ['Commande', 'La commande est enregistrée après confirmation du formulaire ; nous vous appelons pour la valider avant l’expédition.'],
      ['Paiement', 'Moyens de paiement : ceux affichés au panier [À CONFIRMER].'],
      ['Litiges', '[CLAUSES À VALIDER PAR UN JURISTE TUNISIEN].'],
    ],
    ar: [
      ['البائع', 'LUMA — [الكيان القانوني، العنوان، المعرّف الجبائي: يُضاف لاحقًا].'],
      ['المنتجات', 'مستحضرات تجميل. اقرئي صفحة المنتج ومناطق الاستعمال والاحتياطات قبل الاستخدام. الصور الحالية تصاميم مفاهيمية.'],
      ['الأسعار', 'الأسعار بالدينار التونسي كما تُعرض عند الطلب. تُبيَّن مصاريف التوصيل قبل التأكيد.'],
      ['الطلب', 'يُسجَّل الطلب بعد تأكيد النموذج، ونتّصل بكِ لاعتماده قبل الإرسال.'],
      ['الدفع', 'طرق الدفع: المعروضة في السلّة [في انتظار التأكيد].'],
      ['النزاعات', '[بنود يراجعها مختصّ قانوني تونسي].'],
    ],
  },
};
