import React from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton } from '@ionic/react';
import { Link } from 'react-router-dom';
import { ProfileRoutes } from '../../navigation/types';

const ProfileMain: React.FC = () => {
  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar className="bg-gray-900">
          <IonTitle className="text-white text-center">My Profile</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding bg-gray-900 text-white">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-extrabold text-center mb-10 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
            Welcome to Your Profile
          </h1>

          <div className="flex flex-col items-center space-y-4">
            <Link to={`/${ProfileRoutes.Achievements}`} className="w-full max-w-sm">
              <button className="ion-button w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors duration-300">
                View Achievements
              </button>
            </Link>
            {/* Add other profile links here */}
            <Link to="/profile/edit" className="w-full max-w-sm">
              <button className="ion-button w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors duration-300">
                Edit Profile
              </button>
            </Link>
            <Link to="/profile/rank-progress" className="w-full max-w-sm">
              <button className="ion-button w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors duration-300">
                Rank Progress
              </button>
            </Link>
          </div>

          {/* Example Profile Content */}
          <div className="mt-12 text-center">
            <p className="text-lg text-gray-300">This is your main profile page. More content and features will be added here.</p>
            {/* User details, posts, etc. */}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default ProfileMain;
