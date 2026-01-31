import React, { useState, useEffect, useRef } from 'react';
import {
  IonPage,
  IonContent,
  IonCard,
  IonCardContent,
  IonText,
  IonList,
  IonItem,
  IonLabel,
  IonSpinner,
  IonIcon,
  IonButton,
} from '@ionic/react';
import { list } from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import './ListaAsistencia.css';

interface AsistenciaItem {
  record: string;
  date: string;
  time: string;
  join_date: string;
}

const ListaAsistencia: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const contentRef = useRef<HTMLIonContentElement>(null);

  const [asistencias, setAsistencias] = useState<AsistenciaItem[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarAsistencias = async (id: string) => {
    setLoading(true);
    setAsistencias([]); // Limpiar lista antes de cargar
    try {
      const response = await axiosClient.get('/examen.php', { params: { record: id } });
      if (Array.isArray(response.data)) setAsistencias(response.data);
      else setAsistencias([]);
    } catch (error) {
      console.error('Error al cargar asistencias:', error);
      setAsistencias([]);
    } finally {
      setLoading(false);
      setTimeout(() => contentRef.current?.scrollToTop(0), 50);
    }
  };

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    
    if (!userId) {
      history.replace('/login');
      return;
    }

    // Cargar asistencias siempre que cambie la URL (incluido el timestamp)
    cargarAsistencias(userId);
  }, [location.search, history]); // Dependencia en location.search

  const formatearFecha = (fecha: string) => {
    const partes = fecha.split('-');
    return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : fecha;
  };

  return (
    <IonPage>
      <IonContent fullscreen className="lista-page" ref={contentRef}>
        <div className="lista-wrapper">
          <IonCard className="lista-card">
            <IonCardContent>

              <div className="lista-header">
                <IonIcon icon={list} className="lista-main-icon" />
                <IonText className="lista-title">Mi Historial de Asistencia</IonText>
              </div>
              <IonButton
                expand="block"
                fill="outline"
                className="lista-button"
                onClick={() => history.push('/asistencia')}
              >
                Volver
              </IonButton>
              {loading ? (
                <div className="lista-loading">
                  <IonSpinner />
                  <p>Cargando historial...</p>
                </div>
              ) : asistencias.length === 0 ? (
                <IonText color="medium" className="lista-empty">
                  No hay registros de asistencia
                </IonText>
              ) : (
                <IonList className="lista-list">
                  {asistencias.map((asistencia, index) => (
                    <IonItem key={index} className="lista-item">
                      <IonLabel>
                        <h2>📅 Fecha: {formatearFecha(asistencia.date)}</h2>
                        <p>🕐 Hora: {asistencia.time}</p>
                        <p className="lista-join">Registro: {asistencia.join_date}</p>
                      </IonLabel>
                    </IonItem>
                  ))}
                </IonList>
              )}

              <IonButton
                expand="block"
                fill="outline"
                className="lista-button"
                onClick={() => history.push('/asistencia')}
              >
                Volver
              </IonButton>

            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default ListaAsistencia;