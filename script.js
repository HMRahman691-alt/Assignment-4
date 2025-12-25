

// API Configuration
const API_BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const recipeContainer = document.getElementById('recipeContainer');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const recipeModal = document.getElementById('recipeModal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const scrollToTopBtn = document.getElementById('scrollToTop');

let currentRecipes = [];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadDefaultRecipes();
    setupEventListeners();
    setupScrollToTop();
});

// Setup Event Listeners
function setupEventListeners() {

    searchBtn.addEventListener('click', handleSearch);
 
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    closeModal.addEventListener('click', closeRecipeModal);
    
    recipeModal.addEventListener('click', (e) => {
        if (e.target === recipeModal) {
            closeRecipeModal();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !recipeModal.classList.contains('hidden')) {
            closeRecipeModal();
        }
    });

    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Setup Scroll to Top Button
function setupScrollToTop() {
    window.addEventListener('scroll', () => {
        const recipesSection = document.getElementById('recipes');
        if (!recipesSection) return;
        
        const recipesSectionTop = recipesSection.offsetTop;

        if (window.pageYOffset >= recipesSectionTop - 100) {
            scrollToTopBtn.classList.remove('hidden');
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.add('hidden');
            scrollToTopBtn.classList.remove('show');
        }
    });
}

// Handle Search
function handleSearch() {
    const query = searchInput.value.trim();
    
    if (query === '') {
        showError('Please enter a recipe name to search.');
        return;
    }
    
    searchRecipes(query);
}

// Load Default Recipes on Page Load (10 UNIQUE recipes)
async function loadDefaultRecipes() {
    showLoading(true);
    hideError();
    
    try {
        const firstLetters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
        let allRecipes = [];
        const seenIds = new Set();

        const shuffledLetters = firstLetters.sort(() => Math.random() - 0.5);
        
        for (const letter of shuffledLetters) {
            if (allRecipes.length >= 10) break;
            
            const response = await fetch(`${API_BASE_URL}/search.php?f=${letter}`);
            
            if (!response.ok) {
                continue;
            }
            
            const data = await response.json();
            
            if (data.meals && data.meals.length > 0) {
             
                for (const meal of data.meals) {
                    if (!seenIds.has(meal.idMeal)) {
                        seenIds.add(meal.idMeal);
                        allRecipes.push(meal);
                        
                        if (allRecipes.length >= 10) {
                            break;
                        }
                    }
                }
            }
        }

        if (allRecipes.length < 10) {
            for (let i = 0; i < 10 - allRecipes.length; i++) {
                const randomResponse = await fetch(`${API_BASE_URL}/random.php`);
                const randomData = await randomResponse.json();
                
                if (randomData.meals && randomData.meals[0]) {
                    const meal = randomData.meals[0];
                    if (!seenIds.has(meal.idMeal)) {
                        seenIds.add(meal.idMeal);
                        allRecipes.push(meal);
                    }
                }
            }
        }
        
        if (allRecipes.length > 0) {
            currentRecipes = allRecipes;
            displayRecipes(allRecipes);
        } else {
            showError('Failed to load default recipes. Please try searching.');
        }
    } catch (error) {
        console.error('Error fetching default recipes:', error);
        showError('Failed to load recipes. Please check your internet connection.');
    } finally {
        showLoading(false);
    }
}

async function searchRecipes(query) {
    showLoading(true);
    hideError();
    
    try {
        const response = await fetch(`${API_BASE_URL}/search.php?s=${query}`);
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        if (data.meals === null || data.meals.length === 0) {
            showError(`No recipes found for "${query}". Try searching for something else!`);
            recipeContainer.innerHTML = '';
            currentRecipes = [];
        } else {
            currentRecipes = data.meals;
            displayRecipes(data.meals);
        }
    } catch (error) {
        console.error('Error fetching recipes:', error);
        showError('Failed to fetch recipes. Please check your internet connection and try again.');
        recipeContainer.innerHTML = '';
    } finally {
        showLoading(false);
    }
}

// Display Recipes in Grid
function displayRecipes(recipes) {
    recipeContainer.innerHTML = '';
    
    recipes.forEach(meal => {
        const recipeCard = createRecipeCard(meal);
        recipeContainer.appendChild(recipeCard);
    });

    setTimeout(() => {
        const recipesSection = document.getElementById('recipes');
        if (recipesSection) {
            recipesSection.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }
    }, 100);
}

// Create Recipe Card Element
function createRecipeCard(meal) {
    const card = document.createElement('div');
    card.className = 'recipe-card bg-white rounded-lg shadow-lg overflow-hidden';
    
    const imageContainer = document.createElement('div');
    imageContainer.className = 'image-container h-48 overflow-hidden';
    
    const image = document.createElement('img');
    image.src = meal.strMealThumb;
    image.alt = meal.strMeal;
    image.className = 'w-full h-full object-cover';
    image.loading = 'lazy';
    imageContainer.appendChild(image);
    
    const cardBody = document.createElement('div');
    cardBody.className = 'p-6';
    
    const mealName = document.createElement('h3');
    mealName.className = 'text-xl font-bold text-gray-800 mb-3';
    mealName.textContent = meal.strMeal;
    
    const description = document.createElement('p');
    description.className = 'text-gray-600 mb-4 line-clamp-3';
    const shortDescription = getShortDescription(meal.strInstructions);
    description.textContent = shortDescription;

    const badgeContainer = document.createElement('div');
    badgeContainer.className = 'flex flex-wrap gap-2 mb-4';
    
    const categoryBadge = document.createElement('span');
    categoryBadge.className = 'bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm';
    categoryBadge.innerHTML = `<i class="fas fa-tag mr-1"></i>${meal.strCategory}`;
    
    const areaBadge = document.createElement('span');
    areaBadge.className = 'bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm';
    areaBadge.innerHTML = `<i class="fas fa-globe mr-1"></i>${meal.strArea}`;
    
    badgeContainer.appendChild(categoryBadge);
    badgeContainer.appendChild(areaBadge);
  
    const button = document.createElement('button');
    button.className = 'w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 px-6 rounded-lg transition';
    button.innerHTML = '<i class="fas fa-eye mr-2"></i>View Details';
    button.addEventListener('click', () => showRecipeDetails(meal));
   
    cardBody.appendChild(mealName);
    cardBody.appendChild(description);
    cardBody.appendChild(badgeContainer);
    cardBody.appendChild(button);
    
    card.appendChild(imageContainer);
    card.appendChild(cardBody);
    
    return card;
}

function getShortDescription(instructions) {
    if (!instructions) return 'No description available.';
    
    const sentences = instructions.split(/[.!?]+/);
    const shortDesc = sentences.slice(0, 2).join('. ');
    return shortDesc.length > 150 ? shortDesc.substring(0, 150) + '...' : shortDesc + '.';
}

function showRecipeDetails(meal) {
    // Clear previous content
    modalBody.innerHTML = '';

    const modalContent = document.createElement('div');

    const image = document.createElement('img');
    image.src = meal.strMealThumb;
    image.alt = meal.strMeal;
    image.className = 'w-full h-64 md:h-80 object-cover rounded-lg mb-6';
   
    const title = document.createElement('h2');
    title.className = 'text-3xl md:text-4xl font-bold text-gray-800 mb-4';
    title.textContent = meal.strMeal;

    const metaInfo = document.createElement('div');
    metaInfo.className = 'flex flex-wrap gap-4 mb-6';
    
    const categoryInfo = document.createElement('span');
    categoryInfo.className = 'bg-orange-100 text-orange-600 px-4 py-2 rounded-full text-sm md:text-base';
    categoryInfo.innerHTML = `<i class="fas fa-tag mr-2"></i><strong>Category:</strong> ${meal.strCategory}`;
    
    const areaInfo = document.createElement('span');
    areaInfo.className = 'bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-sm md:text-base';
    areaInfo.innerHTML = `<i class="fas fa-globe mr-2"></i><strong>Cuisine:</strong> ${meal.strArea}`;
    
    metaInfo.appendChild(categoryInfo);
    metaInfo.appendChild(areaInfo);

    const ingredientsTitle = document.createElement('h3');
    ingredientsTitle.className = 'text-xl md:text-2xl font-bold text-gray-800 mb-4 mt-6';
    ingredientsTitle.innerHTML = '<i class="fas fa-list-ul mr-2 text-orange-500"></i>Ingredients';
    
    const ingredientsList = document.createElement('ul');
    ingredientsList.className = 'list-disc list-inside mb-6 text-gray-700 space-y-2 text-sm md:text-base';

    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        
        if (ingredient && ingredient.trim() !== '') {
            const li = document.createElement('li');
            li.textContent = `${measure} ${ingredient}`;
            ingredientsList.appendChild(li);
        }
    }

    const instructionsTitle = document.createElement('h3');
    instructionsTitle.className = 'text-xl md:text-2xl font-bold text-gray-800 mb-4 mt-6';
    instructionsTitle.innerHTML = '<i class="fas fa-book mr-2 text-orange-500"></i>Instructions';
    
    const instructions = document.createElement('p');
    instructions.className = 'text-gray-700 leading-relaxed whitespace-pre-line text-sm md:text-base';
    instructions.textContent = meal.strInstructions;

    modalContent.appendChild(image);
    modalContent.appendChild(title);
    modalContent.appendChild(metaInfo);
    modalContent.appendChild(ingredientsTitle);
    modalContent.appendChild(ingredientsList);
    modalContent.appendChild(instructionsTitle);
    modalContent.appendChild(instructions);
    
    // Video Link (if available)
    if (meal.strYoutube) {
        const videoLink = document.createElement('a');
        videoLink.href = meal.strYoutube;
        videoLink.target = '_blank';
        videoLink.className = 'inline-block mt-6 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition text-sm md:text-base';
        videoLink.innerHTML = '<i class="fab fa-youtube mr-2"></i>Watch Video Tutorial';
        modalContent.appendChild(videoLink);
    }
    
    modalBody.appendChild(modalContent);
    
    // Show modal
    recipeModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

// Close Recipe Modal
function closeRecipeModal() {
    recipeModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// Show/Hide Loading Spinner
function showLoading(isLoading) {
    if (isLoading) {
        loadingSpinner.classList.remove('hidden');
    } else {
        loadingSpinner.classList.add('hidden');
    }
}

// Show Error Message
function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    
    setTimeout(() => {
        hideError();
    }, 5000);
}

// Hide Error Message
function hideError() {
    errorMessage.classList.add('hidden');
}