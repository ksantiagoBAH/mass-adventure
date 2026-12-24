import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import {LanguageProvider} from './Language';
import './style.css';
import './lesson.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>);

import './refinements.css';
import './Print.css';
import './gallery/gallery.css';
import './year/year.css';
import './ReaderPrint.css';
import './prayer/Devotional.css';
import './prayer/acts.css';

import './course/course.css';
import './companion.css';
