import { Navigate, Route, Routes } from 'react-router-dom';
import AideMemoireHydraulique from './routes/AideMemoireHydraulique';
import ASavoir from './routes/ASavoir';
import CalculMousse from './routes/CalculMousse';
import Home from './routes/Home';
import MessageRadio from './routes/MessageRadio';
import MesuresUrgence from './routes/MesuresUrgence';
import Parametres from './routes/Parametres';
import PerteCharge from './routes/PerteCharge';
import SurveillanceApr from './routes/SurveillanceApr';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/message-radio" element={<MessageRadio />} />
      <Route path="/mesures-urgence" element={<MesuresUrgence />} />
      <Route path="/calcul-mousse" element={<CalculMousse />} />
      <Route path="/pertes-charge" element={<PerteCharge />} />
      <Route path="/pertes-charge/aide-memoire" element={<AideMemoireHydraulique />} />
      <Route path="/surveillance-apr" element={<SurveillanceApr />} />
      <Route path="/aide-memoire" element={<ASavoir />} />
      <Route path="/a-savoir" element={<ASavoir />} />
      <Route path="/parametres" element={<Parametres />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
