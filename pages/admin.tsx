import Head from "next/head";
import { useEffect } from "react";
import { mount } from "../client/admin";
export default function Page({ partner = false }: { partner?: boolean }) {
  useEffect(() => {
    void mount(partner);
  }, []);
  return (
    <>
      <Head>
        <title>ImDram · Վիճակագրություն</title>
        <link rel="stylesheet" href="/home.css" />
        <link rel="stylesheet" href="/admin.css" />
      </Head>
      <header>
        <a className={"logo"} href={"/"}>
          {"ImDram"}
        </a>
        <a href={"/dashboard"}>{"Իմ էջը ↗"}</a>
      </header>
      <main>
        <small>{partner ? "IMDRAM · ԻՄ ԽԱՆՈՒԹԸ" : "IMDRAM · ԱԴՄԻՆ"}</small>
        <div className={"head"}>
          <h1>
            {partner ? "Խանութի վիճակագրություն" : "Խանութների վիճակագրություն"}
          </h1>
          <div className={"controls"}>
            <select aria-label={"Խանութ"} hidden />
            <button className={"primary"} hidden>
              {"Թարմացնել"}
            </button>
          </div>
        </div>
        <div id={"status"} role={"status"}>
          {"Ստուգվում է հասանելիությունը…"}
        </div>
        <div id={"report"} hidden>
          <div id={"stamp"} />
          <div id={"numbers"} />
          {!partner && (
            <section>
              <h2>Խանութների պատասխանատուներ</h2>
              <p>
                Ընտրիր խանութը և նշիր ImDram-ում արդեն հաստատված հաշվի էլ․
                հասցեն։
              </p>
              <form id="access">
                <select required aria-label="Կցվող խանութ"></select>
                <input
                  type="email"
                  required
                  placeholder="Էլ․ հասցե"
                  aria-label="Էլ․ հասցե"
                />
                <button className="primary">Տալ հասանելիություն</button>
              </form>
              <p id="feedback" role="status" />
              <div id="members" />
            </section>
          )}
          <section hidden={partner}>
            <h2>{"Ըստ խանութի"}</h2>
            <div className={"scroll"} id={"stores"} />
          </section>
          <section>
            <h2>{"Ապրանքներ ըստ օգտատերերի թվի"}</h2>
            <div className={"scroll"} id={"items"} />
            {partner && (
              <>
                <h2>Նոր խնայատուփերի բացում</h2>
                <p>Դադարեցնելիս գործող խնայատուփերը պահպանվում են։</p>
                <div id="products" />
                <p id="feedback" role="status" />
              </>
            )}
          </section>
          <section>
            <h2>{"Վաճառքներ և միջնորդավճարներ"}</h2>
            {
              "Խանութի պատվերների հաստատումը դեռ միացված չէ։ Փորձնական գնումները եկամուտ չեն համարվում։"
            }
          </section>
          <details open>
            <summary>{"Ինչպե՞ս են հաշվվում ցուցանիշները"}</summary>
            <p>
              {
                "«Օգտատերեր»՝ առնվազն մեկ պահպանված խանութային խնայատուփ ունեցող տարբեր հաշիվներ։ Նույն հաշիվը ընդհանուր թվի մեջ հաշվվում է մեկ անգամ։"
              }
            </p>
            <p>
              {
                "«Ակտիվ»՝ առնվազն մեկ բաց, լիցքավորված, դեռ չլրացված խնայատուփ ունեցող հաշիվներ, որոնց ժամկետը չի ավարտվել և դուրսբերման հայտ չկա։ «Լրիվ կուտակված»՝ բաց խնայատուփեր, որոնց գումարը հասել է նպատակին։"
              }
            </p>
            <p>
              {
                "Բացումները ներառում են կոճակով հաշվիչի կրկնակի բացումները։ Գրանցումները խանութի ապրանքի հղումով ստեղծված ու հաստատված հաշիվներն են։ Այս երկու ցուցանիշների հաշվարկը սկսվել է վահանակի ներդրումից։"
              }
            </p>
            <p>
              {
                "Կուտակման և գնման թվերը հիմնված են պահպանված փորձնական տվյալների վրա։ Հաշվի փորձնական տվյալները մաքրելիս դրանք կարող են նվազել։ Վաղաժամ փակումը պարտադիր չի նշանակում հրաժարում։"
              }
            </p>
          </details>
        </div>
      </main>
    </>
  );
}
