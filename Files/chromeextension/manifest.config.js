import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json';
export default defineManifest({
    manifest_version: 3,
    name: 'Flow — Tasks & Focus',
    description: 'A fast, offline-first task manager with projects, labels, calendar, Pomodoro timer and reminders.',
    version: pkg.version,
    icons: {
        16: 'public/icons/icon16.png',
        48: 'public/icons/icon48.png',
        128: 'public/icons/icon128.png',
    },
    action: {
        default_popup: 'popup.html',
        default_icon: {
            16: 'public/icons/icon16.png',
            48: 'public/icons/icon48.png',
            128: 'public/icons/icon128.png',
        },
    },
    background: {
        service_worker: 'src/background/index.ts',
        type: 'module',
    },
    content_scripts: [
        {
            matches: ['<all_urls>'],
            js: ['src/content/index.ts'],
            run_at: 'document_idle',
        },
    ],
    side_panel: {
        default_path: 'sidepanel.html',
    },
    permissions: [
        'storage',
        'unlimitedStorage',
        'alarms',
        'notifications',
        'contextMenus',
        'sidePanel',
        'activeTab',
        'offscreen',
    ],
    host_permissions: [],
    omnibox: {
        keyword: 'todo',
    },
    commands: {
        'quick-add': {
            suggested_key: { default: 'Ctrl+Shift+A', mac: 'Command+Shift+A' },
            description: 'Quick add a task',
        },
        'open-search': {
            suggested_key: { default: 'Ctrl+Shift+F', mac: 'Command+Shift+F' },
            description: 'Search tasks',
        },
        '_execute_action': {
            suggested_key: { default: 'Ctrl+Shift+L', mac: 'Command+Shift+L' },
        },
    },
    minimum_chrome_version: '116',
});
