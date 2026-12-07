import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from "react-native";

import { ZONES } from "../config";

export default function ZoneSelector({ value, onChange }) {

    const [expanded, setExpanded] = useState(false);

    return (
        <View style={styles.container}>

            <TouchableOpacity
                style={styles.selector}
                onPress={() => setExpanded(!expanded)}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
            >
                <Text style={styles.selected}>
                    {value}
                </Text>

                <Text style={styles.arrow}>
                    {expanded ? "▲" : "▼"}
                </Text>
            </TouchableOpacity>

            {expanded && (
                <View style={styles.options}>
                    {ZONES.map((zone) => (
                        <TouchableOpacity
                            key={zone}
                            style={[
                                styles.option,
                                value === zone &&
                                styles.activeOption
                            ]}
                            onPress={() => {
                                onChange(zone);
                                setExpanded(false);
                            }}
                        >
                            <Text style={styles.optionText}>
                                {zone}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16
    },
    selector: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 8,
        backgroundColor: "#ffffff",
        padding: 14
    },
    selected: {
        color: "#102c42",
        fontSize: 15,
        flex: 1
    },
    arrow: {
        color: "#64748b",
        marginLeft: 8
    },
    options: {
        backgroundColor: "#ffffff",
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 8,
        marginTop: 5
    },
    option: {
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9"
    },
    activeOption: {
        backgroundColor: "#ccfbf1"
    },
    optionText: {
        fontSize: 15,
        color: "#102c42"
    }
});
