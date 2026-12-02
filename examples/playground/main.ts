import { createApp } from 'vue';
import App from './App.vue';
import { initAdapters } from './adapters';
import { initSettings } from './settings';
import { bindThemeToDocument } from './theme';
import { registerDemoEditorEngine } from './editorEngine';
import './demo.css';

initSettings();
registerDemoEditorEngine();
bindThemeToDocument();

const app = createApp(App);

initAdapters(app);
app.mount('#app');
