import React, { useState } from "react";

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Platform,
    StatusBar as NativeStatusBar
} from "react-native";

import { StatusBar } from "expo-status-bar";

import HomeScreen from "./screens/HomeScreen";
import SimulatorScreen from "./screens/SimulatorScreen";
import ReportScreen from "./screens/ReportScreen";

export default function App() {

    const [screen, setScreen] = useState("home");

    function renderScreen() {

        switch (screen) {

            case "home":
                return <HomeScreen />;

            case "simulator":
                return <SimulatorScreen />;

            case "report":
                return <ReportScreen />;

            default:
                return <HomeScreen />;
        }
    }

    function renderTab(id, icon, label) {

        const active = screen === id;

        return (
            <TouchableOpacity
                style={styles.tab}
                onPress={() => setScreen(id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
            >

                <Text style={styles.tabIcon}>
                    {icon}
                </Text>

                <Text style={[
                    styles.tabLabel,
                    active && styles.activeTabLabel
                ]}>
                    {label}
                </Text>

                <View style={[
                    styles.indicator,
                    active && styles.activeIndicator
                ]}/>

            </TouchableOpacity>
        );
    }

    function renderScreen() {

      switch (screen) {

        case "home":
          return <HomeScreen />;

        case "simulator":
            return <SimulatorScreen />;

        case "report":
            return <ReportScreen />;

        default:
            return <HomeScreen />;
       }
    }

    return (
        <View style={styles.container}>

            <StatusBar style="dark" />

            <View style={styles.screen}>
                {renderScreen()}
            </View>

            <View style={styles.tabBar}>

                {renderTab("home", "🏠", "Inicio")}

                {renderTab("simulator", "⚡", "Simulador")}

                {renderTab("report", "📋", "Reportes")}

            </View>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        paddingTop: Platform.OS === "android"
            ? NativeStatusBar.currentHeight || 24
            : 50,
        backgroundColor: "#f1f5f9"
    },
    screen: {
        flex: 1
    },
    tabBar: {
        flexDirection: "row",
        backgroundColor: "#ffffff",
        borderTopWidth: 1,
        borderTopColor: "#e2e8f0",
        paddingTop: 10,
        paddingBottom: 35,
        elevation: 8
    },
    tab: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center"
    },
    tabIcon: {
        fontSize: 23,
        marginBottom: 4
    },
    tabLabel: {
        fontSize: 13,
        color: "#64748b"
    },
    activeTabLabel: {
        color: "#0d9488",
        fontWeight: "bold"
    },
    indicator: {
        width: 24,
        height: 3,
        borderRadius: 3,
        marginTop: 5,
        backgroundColor: "transparent"
    },
    activeIndicator: {
        backgroundColor: "#0d9488"
    }
});
