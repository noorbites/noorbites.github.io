# NOOR — المتجر (نسخة المعاينة)

متجر ثابت (static) عربي RTL، mobile-first، من غير build ولا framework.
الاتجاه التصميمي: داكن / تطبيق — أسود #0D0F09 وذهبي #C9A25A، عناوين بخط Noto Kufi Arabic،
ونصوص وأسماء وأسعار بخط IBM Plex Sans Arabic.

## الصفحات
| صفحة | الملف |
|---|---|
| الرئيسية | index.html |
| قسم | category.html?cat=catering |
| صنف | product.html?id=c1 |
| السلة | cart.html |
| إتمام الطلب | checkout.html |
| الطلب جاهز للإرسال | order.html |

## البيانات
كل حاجة في `data/products.json`:

- `meta.showPrices` — `true` تظهر الأسعار، `false` تتخفي وتظهر «السعر على واتساب».
- `meta.placeholderMode` + `meta.placeholderNotice` — التنبيه اللي تحت في الفوتر.
- `meta.phone` / `meta.whatsapp` — رقم المتجر (012133396112 / 2012133396112).
- `meta.instapay` / `meta.vodafoneCash` — بيانات التحويل. **مبدئية** لحد ما تتأكد.
- `meta.transferPlaceholder` — `true` تظهر ملاحظة «بيانات التحويل مبدئية».
- `meta.areas` / `meta.slots` — مناطق التوصيل ومواعيده في فورم الطلب.
- `categories` — الخمس أقسام (id / title / sub / desc).
- `products` — `id, cat, name, desc, weight, serves, price, image, badge, placeholder`.
  - `placeholder: true` معناها الصور مبدئية: الكارت بيتعرض بالكتابة، وصفحة الصنف بتتعرض
    ببلوك تايبوغرافي بدل الصورة.
  - لما تحط صورة حقيقية: `placeholder: false` و `image: "assets/img/....jpg"` —
    صفحة الصنف بتعرضها في إطار ثابت (4:3، أقصى ارتفاع 320px، `object-fit: cover`)
    فمقاسات الصور المختلفة مش بتكسر التصميم.

## الطلب
السلة في `localStorage` (`noor_cart_v1`). الإتمام بيتحقق من البيانات، بيحفظ الطلب في
`noor_last_order`، وبعدين صفحة `order.html` بتفتح واتساب برسالة جاهزة على رقم المتجر
فيها الأصناف والكميات والإجمالي وبيانات التوصيل والدفع.
الدفع: كاش عند الاستلام، أو تحويل إنستاباي / فودافون كاش (بيانات التحويل بتظهر على الشاشة).

## الأرقام
الواجهة كلها بأرقام عربية-هندية (٠١٢٣…). رقم الموبايل في الفوتر ورسالة الواتساب بأرقام
لاتينية عشان تتنقر وتتقرأ عادي.

## ملاحظات
- الصفحات عليها `noindex` لحد ما الموقع يبقى حقيقي.
- الصفحة القديمة في جذر الريبو (index.html) متلمستش.
