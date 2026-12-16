# LUMA: how to make the products and launch the brand

A short, practical guide. Nothing here is a final formula. The laboratory and a cosmetic safety assessor must approve the formula, the label and the claims.

---

## 1. What you sell

| | Underarm Cream | Intimate Freshness Cream |
|---|---|---|
| Tube colour | Blush pink | Lavender |
| Where | Underarms only | **External** skin of the intimate area, only on the areas the lab approves |
| Never | Face, intimate area, broken skin | Inside the vagina, its entrance, mucous membranes, broken skin |
| Packaging | Frosted pink jar, rose-gold lid | Soft lavender tube, flip-top cap |

Same tube, same brand, two clearly separate uses. The tube colour tells them apart.

---

## 2. How to make them (the realistic path)

**Don't cook it at home to sell.** Work with a **cosmetics lab or contract manufacturer (façonnier)** in Tunisia. The sector is large (around 1.6–1.8 billion DT) and has subcontracting labs that do formulation, production and regulatory work.

### Steps

1. **Find 2–3 labs.** Ask: "Do you make creams? Can you fill jars and soft tubes? What is your minimum order?" Good places to look: APII/CONECT directories, Tanitjobs "cosmétique" companies, and suppliers at cosmetics fairs.
2. **Give them the brief** (section 3). They propose a formula.
3. **Samples**: test the texture, the scent and how it feels in the tube.
4. **Tests** (the lab runs them):
   - stability at different temperatures (Tunisian summer: a car can reach 50 °C+)
   - **compatibility with the jar and the tube** (no leaking, colour change or cap problems)
   - preservative/microbiology test if the formula contains water
   - a safety assessment by a qualified person
5. **Lab sends you the final data.** Put it in `website/lib/catalog.js`:
   - INCI ingredients
   - net weight (g)
   - directions
   - warnings
   - PAO / shelf life
   - storage
   - manufacturer
   - approved areas for the intimate cream
6. **Small first batch** (for example 300–500 tubes each) before scaling up.

---

## 3. Brief for the lab (copy and send)

### Both creams

- Underarm: a thick cream for a **jar**. Intimate: a **soft cream for a squeeze tube**.
- Must stay stable in heat.
  - Formulators often use **candelilla wax** (melts around 70 °C) rather than beeswax (around 63 °C).
  - Avoid too much coconut oil, which melts around 24 °C.
- No claims we cannot prove. We will not write: "100% natural", "dermatologically tested", "antibacterial", "for sensitive skin" or "long-lasting", unless the lab gives written proof.

### Underarm Cream

- A **deodorant**, not an antiperspirant (no aluminium salts needed).
- **Low or no baking soda.** It is a common cause of underarm irritation in natural deodorants.
  - Typical gentler odour-control ingredients to discuss with the lab: **magnesium hydroxide**, **zinc ricinoleate**, and absorbent powders such as arrowroot or clay.
- Light scent or fragrance-free version: decide with the lab.

### Intimate Freshness Cream (be extra careful)

- **External use only.** The lab defines exactly which areas are approved.
- Hospital vulval-care guides (UK NHS) advise avoiding:
  - **perfume**
  - **deodorants**
  - essential oils such as **tea tree**
  - irritating products on the vulva
- So ask for:
  - **fragrance-free** (or extremely mild, tested)
  - **no essential oils**
  - **no harsh actives**
  - a soothing, simple formula
- This product must never be presented as a treatment. An unusual smell with itching, pain or discharge means seeing a doctor. The site already says this.

---

## 4. The packaging

- **Underarm Cream:**
  - frosted pink jar with a rose-gold lid
  - ask the supplier for glass or a heavier PET/PP "glass-look" jar (lighter and safer for delivery)
  - add an inner seal or disc so the client sees it was never opened
- **Intimate Freshness Cream:**
  - soft lavender tube with a purple flip-top cap
  - it's the most hygienic choice for this area: no fingers in the product
  - a tube needs a soft cream, so tell the lab: **soft cream, not a solid stick**
- **Test the packaging with your formula** before ordering in bulk: leaks, colour, cap fit, transport.
- The printed label must include:
  - product name
  - use area
  - net weight
  - ingredients (INCI)
  - warnings
  - batch number
  - expiry date or PAO
  - manufacturer or responsible person and address
  - "Made in Tunisia" (if true)

## 5. Rules in Tunisia (check before selling)

- Sources disagree.
  - Several say cosmetics need an **authorisation (AMC) from the DPM** (Ministry of Health, pharmacy and medicines directorate, now ANMPS).
  - A 2023 pharmacy-society bulletin says there is no specific cosmetics law.
  - In both cases, **consumer law 92‑117** makes the maker responsible for safety and quality.
- **What to do:** ask your lab (they deal with this every day) and the DPM/ANMPS directly which file you need for the two creams. Keep every test report.
- You also need:
  - a legal business (RNE registration, tax ID)
  - the terms of sale
  - a returns policy for hygiene products

  Fill these into `website/lib/policies.js`.

---

## 6. Price (simple formula)

```
cost of one tube  = formula + tube + label + filling
price             = cost × 3 to 4   (covers ads, delivery losses, refused parcels, profit)
Duo discount      = 5 to 10 DT       (set it in Admin → Produits → Offre Duo)
```

Compare with what similar creams sell for in Tunisian pharmacies and on Instagram. Don't be the cheapest. Look premium and clear.

---

## 7. Selling online in Tunisia

- **Cash on delivery is king.** Most online buyers still pay in cash at delivery because they don't trust online payment. The site is built for that.
- **Refused parcels are the big risk.** Around 30% of COD orders are refused in some reports, and opened hygiene products can't be resold. Your best protection is already in the admin:
  - **confirm every order on WhatsApp** before shipping (the client answers 1 or 0)
  - call when there's no answer
  - do not ship unconfirmed orders
- **What makes people buy:**
  - real photos of the real jar and tube
  - a short video opening the jar and pressing the tube
  - clear prices
  - a free-delivery threshold
  - the Duo
  - quick WhatsApp answers
- **Never** post fake reviews or fake "only 3 left". Once you have real customers, ask them for honest reviews (with permission) and add them.

---

## 8. Launch checklist

- [ ] Lab chosen, formulas approved, tests passed
- [ ] Rules checked with the lab and DPM/ANMPS
- [ ] Jars and tubes ordered and tested with the formulas
- [ ] Product data filled in `website/lib/catalog.js` (then "À confirmer" disappears)
- [ ] Real product photos and a short opening video
- [ ] Admin → Réglages:
  - real prices
  - delivery fee and free-delivery threshold
  - cash on delivery on
  - phone and WhatsApp numbers
  - Instagram link
  - turn off test prices
  - open orders
- [ ] Admin → Produits: Duo discount
- [ ] WhatsApp connected (`LANCER-WHATSAPP.bat`)
- [ ] `ADMIN_PASSWORD` set on Vercel (the admin is open without it)
- [ ] Legal texts filled in `website/lib/policies.js`
- [ ] A courier contract (Aramex, First Delivery, local couriers…) and its delivery times written in Réglages

---

### Sources

- Cosmetics authorisation (AMC/DPM):
  - [UNCTAD/MCDE green initiatives study](https://africatradeagreements.tn/wp-content/uploads/2026/07/PIIVSN_-CNUCED-MCDE_-Livrable-3_-Strategie-CdV-PAM.pdf)
  - [Arema regulatory guide](https://arema-international.com/fr/details_blog.php?id=10)
  - [DPM registration guide](https://portail.anmps.tn/sites/default/files/2025-09/guide_enreg1998.pdf)
  - [SSPT bulletin, Dec 2023](https://sspt.tn/wp-content/uploads/2026/10/169_Decembre_2023.pdf)
- Tunisian cosmetics sector:
  - [Tanitjobs guide](https://www.tanitjobs.com/blog/1169/emploi-cosmetique-parfumerie-huiles-essentielles-formulateur-technicien-production-tunisie-2026/)
  - [L'Économiste Maghrébin](https://www.leconomistemaghrebin.com/2025/12/04/made-in-tunisia-reveler-le-potentiel-cosmetique/)
- Deodorant actives and waxes:
  - [US9314412 (Mg/Zn hydroxide stick)](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9314412)
  - [US9302127 (zinc ricinoleate)](https://patents.google.com/patent/US9302127B2/en)
  - [Soap Deli News (candelilla vs beeswax, baking soda)](https://soapdelinews.com/2017/02/palmarosa-lime-natural-deodorant-recipe.html)
- Vulval skin care:
  - [Leeds Teaching Hospitals NHS](https://www.leedsth.nhs.uk/patients/resources/vulval-care-advice/)
  - [Liverpool Women's NHS](https://liverpoolwomens.nhs.uk/media/5814/care-of-the-vulval-skin.pdf)
  - [Wirral Community NHS](https://www.wchc.nhs.uk/services/pelvic-health/vulva-skin-care-advice/)
- Paperboard tubes:
  - [Stora Enso tube](https://www.packagingeurope.com/stora-enso-introduces-a-renewable-paperboard-tube-for-cosmetics-packaging-to-replace-plastic.md)
  - [P&G paper deodorant tube](https://www.packworld.com/leaders-new/business-drivers-specialty/sustainability/article/21129273/pg-debuts-paper-deodorant-tube)
  - [Beauty Packaging / Paper Tube Co.](https://www.beautypackaging.com/live-from-shows/luxe-pack/2023-05-17/paper-tube-showcases-paper-solutions-for-lip-balms-deodorant)
- Tunisian e-commerce and cash on delivery:
  - [Tunisie Numérique](https://www.tunisienumerique.com/retours-ecommerce-menace-rentabilite/)
  - [La Presse](https://www.lapresse.tn/2025/10/27/clin-doeil-arnaque-en-ligne-livree-a-domicile/)
  - [Trade.gov Tunisia eCommerce](https://www.trade.gov/country-commercial-guides/tunisia-ecommerce)
- Claim rules (EU reference): [Regulation (EU) 655/2013](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32013R0655)
