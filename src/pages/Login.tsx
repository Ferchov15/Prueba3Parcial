import React, { useState } from 'react';
import {
  IonPage,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonIcon,
} from '@ionic/react';
import { personCircle, person, idCard } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import './Login.css';

const Login: React.FC = () => {
  const history = useHistory();
  const [user, setUser] = useState('');
  const [cedula, setCedula] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError('');

    if (!user || !cedula || cedula.length !== 10) {
      setError('Usuario o cédula inválidos');
      return;
    }

    setLoading(true);

    try {
      const response = await axiosClient.get('/examen.php', {
        params: {
          user,
          pass: cedula,
        },
      });

      if (!response.data || response.data.length === 0) {
        setError('Usuario o cédula incorrectos');
        return;
      }

      const userData = response.data[0];

      localStorage.setItem('userId', userData.record);
      localStorage.setItem('cedula', userData.id);
      localStorage.setItem('userName', `${userData.names} ${userData.lastnames}`);
      localStorage.setItem('userLogin', userData.user);

      history.replace('/asistencia');
    } catch (err) {
      console.error('Error de login:', err);
      setError('Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="login-page">
        <IonCard className="login-card">
          <IonCardHeader className="login-header">
            <IonIcon icon={personCircle} className="login-main-icon" />
            <IonCardTitle className="login-card-title">
              Registro de Asistencia
            </IonCardTitle>
          </IonCardHeader>

          <IonCardContent>
            <IonItem>
              <IonIcon icon={person} slot="start" />
              <IonInput
                placeholder="Ingrese su usuario"
                value={user}
                onIonChange={(e) => setUser(e.detail.value!)}
              />
            </IonItem>

            <IonItem>
              <IonIcon icon={idCard} slot="start" />
              <IonInput
                placeholder="Ingrese su cédula"
                maxlength={10}
                value={cedula}
                onIonChange={(e) => setCedula(e.detail.value!)}
              />
            </IonItem>

            {error && (
              <IonText color="danger">
                <p className="login-error">{error}</p>
              </IonText>
            )}

            <IonButton expand="block" onClick={handleLogin} disabled={loading}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </IonButton>

            <IonText color="medium">
              <p className="login-security">
                Por su seguridad, NO comparta su usuario y clave con terceros
              </p>
            </IonText>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default Login;
