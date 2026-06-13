import React, { useState, useEffect } from 'react';
import bridge from '@vkontakte/vk-bridge';
import { ScreenSpinner, AdaptivityProvider, AppRoot, ConfigProvider, SplitLayout, SplitCol, ModalRoot, ModalCard, ButtonGroup, Button } from '@vkontakte/vkui';

import { Icon56CheckCircleOutline } from '@vkontakte/icons';

import '@vkontakte/vkui/dist/vkui.css';

import Home from './panels/Home';

const App = () => {
	const [popout, setPopout] = useState(<ScreenSpinner size='large' />);
	const [animate, setAnimate] = useState(false);

	const panels = Home({ setPopout, setAnimate });

	return (
		<ConfigProvider>
			<AdaptivityProvider>
				<AppRoot>
					<SplitLayout popout={popout}>
						<SplitCol animate={animate}>
							{panels}
						</SplitCol>
					</SplitLayout>
				</AppRoot>
			</AdaptivityProvider>
		</ConfigProvider>
	);
}

export default App;
