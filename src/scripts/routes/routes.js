import HomePage from '../pages/home/home-page';
import AddStoryPage from '../pages/add/add-story-page'; 


const routes = {
  '/': new HomePage(),
  '/add-story': new AddStoryPage(),
  
};

export default routes;
