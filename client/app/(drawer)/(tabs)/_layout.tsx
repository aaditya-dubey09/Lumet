import { tabs } from "@/src/constants/data";
import clsx from "clsx";
import { Tabs } from "expo-router";
import { Image, View } from "react-native";

const TAB_BAR = {
    height: 72,
    iconFrame: 48,
};

const TabIcon = ({ focused, icon, activeIcon }: TabIconProps) => {
    const displayIcon = focused ? (activeIcon ?? icon) : icon;
    const tabName = tabs.find(tab => tab.icon === icon)?.name;

    return (
        <View className="size-12 items-center justify-center">
            <View className='size-12 items-center justify-center rounded-full bg-transparent'>
                <Image
                    source={displayIcon}
                    resizeMode="contain"
                    className={clsx('size-8',
                        tabName === 'profile' && 'size-10',
                        tabName === 'profile' && focused && 'size-10 rounded-full border-2 border-black')}
                />
            </View>
        </View>
    );
};
const TabLayout = () => {

    const baseTabBarStyle = {
        height: TAB_BAR.height,
        backgroundColor: '#fff9e3',
        elevation: 0,
    };

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarStyle: baseTabBarStyle,
                tabBarItemStyle: {
                    paddingVertical: TAB_BAR.height / 2 - TAB_BAR.iconFrame / 1.6,
                },
                tabBarIconStyle: {
                    width: TAB_BAR.iconFrame,
                    height: TAB_BAR.iconFrame,
                    alignItems: 'center',
                },
            }}
        >
            {tabs?.map((tab) => {
                const isCreateTab = tab.name === 'create';

                return (
                    <Tabs.Screen
                        key={tab.name}
                        name={tab.name}
                        options={{
                            title: tab.title,
                            tabBarStyle: isCreateTab ? { display: 'none' } : baseTabBarStyle,
                            tabBarIcon: ({ focused }) => (
                                <TabIcon
                                    focused={focused}
                                    icon={tab.icon}
                                    activeIcon={tab.activeIcon}
                                />
                            ),
                        }}
                    />
                );
            })}
        </Tabs>
    );
}

export default TabLayout;