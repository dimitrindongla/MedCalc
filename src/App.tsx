import { useEffect } from 'react'
import { PageAction } from './ui/PageAction'
import { Route, Routes } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { tools, calculatorPath } from './catalog/tools'
import { Catalog } from './catalog/Catalog'
import { SettingsPage, HistoryPage } from './features/LocalPages'
import { Language, LocalData, useLocalData } from './preferences'

export default function App() {
  const data = useLocalData()
  const {
    settings,
    prefs: { english, dark },
  } = data
  useEffect(() => {
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        'content',
        english
          ? 'MedCalc provides six educational calculators and converters. Calculations run locally in your browser with optional history.'
          : 'MedCalc propose six calculateurs et convertisseurs à usage éducatif. Calculs locaux dans votre navigateur, historique facultatif.',
      )
    document.documentElement.lang = english ? 'en' : 'fr'
    document.documentElement.classList.toggle('dark', dark)
  }, [dark, english])
  const pages = [
    [
      'confidentialite',
      'Confidentialité',
      'Privacy',
      'Les calculs restent dans votre navigateur. Préférences, favoris et historique facultatif restent sur cet appareil.',
      'Calculations run in your browser. Preferences, favorites and optional history are stored on this device.',
    ],
    [
      'a-propos',
      'À propos de MedCalc',
      'About MedCalc',
      'Outils de calcul médical et de conversion, conçus à des fins éducatives.\n\nLes résultats ne remplacent pas le jugement d’un professionnel de santé.\n\nLes calculs sont effectués localement dans le navigateur. Aucun dossier patient n’est demandé.',
      'Medical calculators and conversions for educational use.\n\nResults do not replace a healthcare professional’s judgment.\n\nCalculations run locally in your browser. No patient records are requested.',
    ],
    ['*', '404 — Page introuvable', '404 — Page not found', '', ''],
  ]
  return (
    <Language.Provider value={english}>
      <LocalData.Provider value={data}>
        {data.failed && (
          <p role="alert" className="border-l-4 border-error p-3">
            {english
              ? 'Local storage error. Changes may not persist. Check your browser’s site data.'
              : 'Erreur de stockage local. Les changements peuvent ne pas être conservés. Vérifiez les données du site dans votre navigateur.'}
          </p>
        )}
        <Routes>
          <Route element={<AppLayout {...settings} />}>
            <Route path="historique" element={<HistoryPage />} />
            <Route path="parametres" element={<SettingsPage />} />
            <Route index element={<Catalog />} />
            <Route path="catalogue" element={<Catalog />} />
            {tools.map((tool) => (
              <Route
                key={tool.id}
                path={calculatorPath(tool.id)}
                element={<Catalog tool={tool} />}
              />
            ))}
            <Route path="favoris" element={<Catalog favorites />} />
            {pages.map(([path, fr, en, d, e]) => (
              <Route
                key={path}
                path={path}
                element={
                  <>
                    <h1 className="mb-4 text-3xl font-bold md:text-5xl">
                      {path === '*' ? (
                        <>
                          <span className="sr-only">404 </span>
                          {english ? 'Page not found' : 'Page introuvable'}
                        </>
                      ) : english ? (
                        en
                      ) : (
                        fr
                      )}
                    </h1>
                    <p className="mb-4 max-w-[640px] whitespace-pre-line leading-5">
                      {path === '*'
                        ? english
                          ? 'This calculator is unavailable.'
                          : 'Ce calculateur n’est pas disponible.'
                        : english
                          ? e
                          : d}
                    </p>

                    <PageAction primary to="/">
                      {english ? 'Back to calculators' : 'Retour aux calculateurs'}
                    </PageAction>
                  </>
                }
              />
            ))}
          </Route>
        </Routes>
      </LocalData.Provider>
    </Language.Provider>
  )
}
