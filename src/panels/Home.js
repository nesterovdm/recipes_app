import React, { useRef, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import bridge from '@vkontakte/vk-bridge';

import { PanelSpinner, Spacing, Snackbar, Placeholder, Title, Counter, PopoutWrapper, usePlatform, Platform, Progress, View, Panel, PanelHeader, PanelHeaderBack, Header, Button, Group, Cell, Div, Spinner, ScreenSpinner, ButtonGroup, ContentCard, CardGrid, Card, Root, RadioGroup, Radio, Separator } from '@vkontakte/vkui';

import { Icon16ErrorCircleFill, Icon56ErrorOutline } from '@vkontakte/icons';

import axios from 'axios';
import $ from 'jquery';

let timeAd = 30;
setInterval(function () {
	timeAd += 1;
}, 1000);

const Home = ({ setPopout, setAnimate }) => {
	const platform = usePlatform();

	const [activeView, setActiveView] = useState(null);
	const [activePanel, setActivePanel] = useState('spinner');
	const [recipes, setRecipes] = useState([]);
	const [dataRecipe, setDataRecipe] = useState([]);
	const [snackbar, setSnackbar] = useState(null);
	const [recipeError, setRecipeError] = useState(0);
	const [nextRecipeId, setNextRecipeId] = useState(0);
	

	let search = window.location.search;
	let getParams = search.split("?")[1];

	let site = "https://recipes-app.vktests-app.ru/";

	function openVKAd (openPanelAfterShow = '', reset = 0) {
    	setPopout(<ScreenSpinner size='large' />);
    	if(timeAd >= 30 || reset == 1) {
	    	bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
	    	.then((data) => {
	    		timeAd = 0;
	    		if (openPanelAfterShow != "") {
	    			setActivePanel(openPanelAfterShow);
	    		}
	    		setPopout(null);
	    	})

	    	.catch((error) => {
	    		timeAd = 0;
	    		if (openPanelAfterShow != "") {
	    			setActivePanel(openPanelAfterShow);
	    		}
	    		setPopout(null);
	    	});
	    } else {
	    	if (openPanelAfterShow != "") {
    			setActivePanel(openPanelAfterShow);
    		}
    		setPopout(null);
	    }
    }

	useEffect(() => {
		setPopout(<ScreenSpinner size='large' />);
		axios.get(site + "get_recipes?" + getParams)
			.then(function (recipesData) {
				if(recipesData['data']['response']) {
					setRecipes(recipesData['data']['response']);
					setActivePanel('recipes');
					setActiveView('panelsApp');
					setAnimate(true);
					setPopout(null);
				} else {
					setActivePanel('error_app');
					setActiveView('panelsApp');
					setPopout(null);
				}
			})

			.catch(function (errorCheck) {
				setActivePanel('error_app');
				setActiveView('panelsApp');
				setPopout(null);
			});
	}, []);

	function loadRecipe (id) {
		let recipeIdFound = 0;
		let nextRecipeId = 0;
		for (let thisRecipeData of recipes) {
			if (recipeIdFound == 1) {
				nextRecipeId = thisRecipeData['id'];
				break;
			}
			if (thisRecipeData['id'] == id) {
				recipeIdFound = 1;
			}
		}
		setNextRecipeId(nextRecipeId);
		axios.get(site + "open_recipe?id=" + id + "&" + getParams)
			.then(function (recipeData) {
				if(recipeData['data']['response']) {
					setDataRecipe(recipeData['data']['response']);
					//openVKAd('recipe');
					setActivePanel('recipe');
					setPopout(null);
				} else {
					setRecipeError(1);
				}
			})

			.catch(function (errorCheck) {
				setRecipeError(1);
			});
	}

	function openRecipe (id) {
		setRecipeError(0);
		setDataRecipe([]);
		setActivePanel('recipe');
		setTimeout(function () {
			if(timeAd >= 30) {
				bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
		    	.then((data) => {
		    		timeAd = 1;
		    		loadRecipe(id);
		    	})

		    	.catch((error) => {
		    		loadRecipe(id);
		    	});
			} else {
				loadRecipe(id);
			}
		}, 500);
	} 
	
	let i = 0;

	return [
		<Root activeView={activeView}>
		<View activePanel={activePanel} id="panelsApp">

			<Panel id="spinner">
				<Group>
					<Div style={{ textAlign: "center" }}>
						<Spinner size="large" style={{ margin: '20px 0' }} />
					</Div>
				</Group>
			</Panel>

			<Panel id="error_app">
				<Placeholder
			      icon={<Icon56ErrorOutline />}
			      header="Приложение временно недоступно"
			    >
			      Идут технические работы. Пожалуйста, попробуйте позже
			    </Placeholder>
			</Panel>

			<Panel id="recipes">
				{(recipes && recipes.length > 0) &&
					<Group>
						<CardGrid size="l">
							{recipes.map((recipe) => {
								return [
									<ContentCard
						              onClick={() => openRecipe(recipe['id'])}
						              src={recipe['src_image']}
						              header={recipe['name']}
						              caption={<div>{recipe['description']}<Button stretched={true} mode="link" style={{ margin: "10px 0" }}>Открыть рецепт</Button></div>}
						              maxHeight={200}
						            />
								];
			  				})}
	  					</CardGrid>
	  				</Group>
		    	}
			</Panel>

			<Panel id="recipe">
				<PanelHeader
		          separator={false}
		          before={<PanelHeaderBack onClick={() => { setActivePanel('recipes'); }} />}
		        >
		          Рецепт
		        </PanelHeader>
	        	{recipeError == 1 ? 
		        	( <Placeholder
				      icon={<Icon56ErrorOutline />}
				      header="Не удалось загрузить рецепт"
				    >
				      Пожалуйста, выберите другой рецепт или попробуйте позже
				    </Placeholder> )
		        	:
		        	(dataRecipe['name'] ?
		        		( <div>
			        		<Group>
				        	 	<Div style={{ textAlign: "center" }}><b>{dataRecipe['name']}</b></Div>
				        		{Object.keys(dataRecipe['data_ingredients']).map((name_group) => {
						        	
				        			return [ 
				        				<div>
				        					<Header mode="secondary">{name_group}</Header>
				        					<Div style={{ paddingTop: "12px" }}>
								        	{dataRecipe['data_ingredients'][name_group].map((data_ingredient) => {
								        		return [
								        			<div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", "width": "100%", margin: "5px 0" }}>
								        				<span style={{ whiteSpace: "nowrap" }}>{data_ingredient[0]}</span>
								        				<span style={{ flexGrow: 1, borderBottom: "1px dotted var(--vkui--color_text_primary)", margin: "0 10px" }}></span>
								        				<span style={{ whiteSpace: "nowrap" }}>{data_ingredient[1]}</span>
								        			</div>
								        		]
								        	})}
								        	</Div>
							        	</div>
						        	];
					        	})}
					        	
					        	<Spacing size={16}>
							        <Separator />
							    </Spacing>

				        		<Header mode="primary">Пошаговое приготовление</Header>
					        	{Object.keys(dataRecipe['data_recipe']).map((i_step) => {
						        	i += 1;
					        		return [
						        		<div>
						        			<Header mode="secondary">Шаг {i}</Header>
						        			{dataRecipe['data_recipe'][i_step]['src_image'] != "" && <img src={dataRecipe['data_recipe'][i_step]['src_image']} style={{ display: "block", borderRadius: "10px", width: "94%", margin: "5px auto" }} /> }
						        			<div style={{ margin: "5px 12px" }}>{dataRecipe['data_recipe'][i_step]['text']}</div>
						        		</div>
						        	]
					        	})}
					        	<Div>
					        	<ButtonGroup mode="vertical" gap="m" stretched>
							        {nextRecipeId != 0 && <Button size="l" appearance="accent" stretched onClick={() => openRecipe(nextRecipeId)}>Следующий рецепт</Button>}
							        <Button size="l" appearance="accent" mode="tertiary" stretched onClick={() => setActivePanel('recipes')}>Меню салатов</Button>
						        </ButtonGroup>
					        	</Div>
					        </Group>
						</div> )
					: ( <PanelSpinner /> )
					)
				}
			</Panel>

			{snackbar}
		</View>
		</Root>
	];
};

Home.propTypes = {
};

export default Home;
