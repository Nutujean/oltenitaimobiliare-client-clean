import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function CumFaciPozeBune() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <Helmet>
        <title>Cum faci poze bune pentru un anunț imobiliar | Ghid Oltenița</title>
        <meta
          name="description"
          content="Află cum fotografiezi un apartament sau o casă pentru anunț, de la lumină și încadrare până la ordinea imaginilor."
        />
        <link rel="canonical" href="https://oltenitaimobiliare.ro/ghid-imobiliar/cum-faci-poze-bune" />
      </Helmet>

      <Link to="/ghid-imobiliar" className="inline-block mb-6 text-blue-700 font-medium">
        ← Înapoi la Ghid imobiliar
      </Link>
      <article className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 md:p-10 space-y-6">
        <h1 className="text-3xl md:text-4xl font-bold">Cum faci poze bune pentru apartamentul sau casa ta</h1>
        <p>Fotografiile trebuie să arate cum sunt legate între ele camerele, câtă lumină intră și ce stare are locuința. Poți face aceste imagini cu telefonul.</p>

        <section>
          <h2 className="text-xl font-bold mb-2">Pregătește camerele și folosește lumina naturală</h2>
          <p>Eliberează blaturile și podeaua, trage perdelele și șterge lentila telefonului. Fotografiază ziua, când lumina este uniformă. Dacă fereastra iese complet albă, schimbă unghiul de fotografiere sau redu expunerea.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">Fotografiază din prag sau dintr-un colț</h2>
          <p>Ține telefonul orizontal, la aproximativ înălțimea pieptului, cu grila activată. Aliniază marginile ușilor cu liniile verticale. Începe cu obiectivul 1×, deoarece un obiectiv ultra-larg poate deforma pereții și mobilierul.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">Alege o ordine care explică proprietatea</h2>
          <p>Pune prima fotografia care reprezintă cel mai bine oferta, de exemplu livingul luminos sau fațada casei. Continuă cu dormitoarele, bucătăria, baia și spațiile exterioare care fac parte din ofertă. O fotografie a holului poate clarifica accesul între încăperi.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">Verifică imaginile înainte de publicare</h2>
          <p>Elimină cadrele mișcate și fotografiile aproape identice. Păstrează culorile naturale și arată starea reală a proprietății. Verifică dacă în cadru apar acte, fotografii de familie sau alte date personale pe care le poți îndepărta înainte să refaci poza.</p>
        </section>
        <Link to="/adauga-anunt" className="inline-block text-blue-700 font-semibold">Publică un anunț</Link>
      </article>
    </main>
  );
}
