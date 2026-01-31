import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonText,
  IonIcon,
  IonInput,
} from '@ionic/react';
import { personCircle } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import './Asistencia.css';

const Asistencia: React.FC = () => {
  const history = useHistory();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [userName, setUserName] = useState('');
  const [showValidation, setShowValidation] = useState(false);
  const [validationPositions, setValidationPositions] = useState<number[]>([]);
  const [digit1, setDigit1] = useState('');
  const [digit2, setDigit2] = useState('');
  const [userId, setUserId] = useState(localStorage.getItem('userId'));
  const [userLogin, setUserLogin] = useState(localStorage.getItem('userLogin'));
  const [cedula, setCedula] = useState(localStorage.getItem('cedula') || '');

  const actualizarUsuario = () => {
    setUserId(localStorage.getItem('userId'));
    setUserLogin(localStorage.getItem('userLogin'));
    setCedula(localStorage.getItem('cedula') || '');
    setUserName(localStorage.getItem('userName') || '');
  };

  useEffect(() => {
    if (!userId || !cedula) {
      history.replace('/login');
      return;
    }

    actualizarUsuario();

    const handleStorageChange = () => {
      actualizarUsuario();
    };
    window.addEventListener('storage', handleStorageChange);

    return () => window.removeEventListener('storage', handleStorageChange);
  }, [history]);

  const iniciarValidacion = () => {
    const posiciones: number[] = [];
    while (posiciones.length < 2) {
      const p = Math.floor(Math.random() * 10);
      if (!posiciones.includes(p)) posiciones.push(p);
    }
    posiciones.sort((a, b) => a - b);

    setValidationPositions(posiciones);
    setDigit1('');
    setDigit2('');
    setShowValidation(true);
    setMessage('');
  };

  const verificarDigitos = () => {
    const correcta = cedula[validationPositions[0]] + cedula[validationPositions[1]];
    const ingresada = digit1 + digit2;

    if (ingresada !== correcta) {
      setMessage('❌ Dígitos incorrectos');
      return;
    }

    registrarAsistenciaAPI();
    setShowValidation(false);
  };

  const registrarAsistenciaAPI = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await axiosClient.post('/examen.php', {
        record_user: parseInt(userId || '0'),
        join_user: userLogin || 'app',
      });

      if (response.data?.message?.includes('correctamente')) {
        setMessage('✅ Asistencia registrada correctamente');
      } else {
        setMessage('❌ No se pudo registrar la asistencia');
      }
    } catch {
      setMessage('❌ Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  // FUNCIÓN MODIFICADA: Navega con timestamp para forzar recarga
  const irALista = () => {
    const timestamp = new Date().getTime();
    history.push(`/lista?refresh=${timestamp}`);
  };

  const cerrarSesion = () => {
    localStorage.clear();
    setUserId(null);
    setUserLogin(null);
    setCedula('');
    setUserName('');
    history.replace('/login');
  };

  return (
    <IonPage>
      <IonContent fullscreen className="asistencia-page">
        <div className="asistencia-wrapper">
          <IonCard className="asistencia-card">
            <IonCardContent>
              <IonIcon icon={personCircle} className="asistencia-main-icon" />
              <IonText className="asistencia-title">Bienvenido/a</IonText>
              {userName && <IonText className="asistencia-username">{userName}</IonText>}

              <IonButton
                expand="block"
                color="success"
                onClick={iniciarValidacion}
                disabled={loading}
              >
                Registrar Asistencia
              </IonButton>

              {showValidation && (
                <div style={{ marginTop: 20 }}>
                  <p>Ingrese los dígitos de su cédula:</p>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                    <div className="digit-box">{validationPositions[0] + 1}</div>
                    <IonInput
                      type="text"
                      maxlength={1}
                      className="digit-input"
                      value={digit1}
                      onIonChange={(e) => setDigit1(e.detail.value!)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 15 }}>
                    <div className="digit-box">{validationPositions[1] + 1}</div>
                    <IonInput
                      type="text"
                      maxlength={1}
                      className="digit-input"
                      value={digit2}
                      onIonChange={(e) => setDigit2(e.detail.value!)}
                    />
                  </div>
                  <IonButton expand="block" onClick={verificarDigitos}>
                    Verificar
                  </IonButton>
                </div>
              )}

              {message && (
                <IonText
                  color={message.includes('✅') ? 'success' : 'danger'}
                  style={{ display: 'block', marginTop: 15 }}
                >
                  {message}
                </IonText>
              )}

              {/* BOTÓN MODIFICADO */}
              <IonButton expand="block" color="primary" onClick={irALista}>
                Listar Asistencia
              </IonButton>

              <IonButton color="danger" onClick={cerrarSesion}>
                Cerrar Sesión
              </IonButton>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Asistencia;