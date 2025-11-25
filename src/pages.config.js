import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Pipeline from './pages/Pipeline';
import Inbox from './pages/Inbox';
import Tasks from './pages/Tasks';
import Campaigns from './pages/Campaigns';
import Automations from './pages/Automations';
import Reports from './pages/Reports';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "Leads": Leads,
    "Pipeline": Pipeline,
    "Inbox": Inbox,
    "Tasks": Tasks,
    "Campaigns": Campaigns,
    "Automations": Automations,
    "Reports": Reports,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};