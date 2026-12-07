import React, {
    useEffect,
    useState,
    useRef,
    useCallback
} from "react";

import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    RefreshControl
} from "react-native";

import StatusCard from "../components/StatusCard";
import ZoneCard from "../components/ZoneCard";

import {
    getClusterStatus,
    getZonesSummary
} from "../services/api";

export default function HomeScreen() {

    const [cluster, setCluster] = useState(null);
    const [zones, setZones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);

    const inFlight = useRef(false);

    const loadData = useCallback(async () => {

        if (inFlight.current) return;

        inFlight.current = true;

        try {

            const [clusterData, zonesData] =
                await Promise.all([
                    getClusterStatus(),
                    getZonesSummary()
                ]);

            setCluster(clusterData);
            setZones(zonesData);
            setLastUpdate(new Date());
            setError(null);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);
            setRefreshing(false);
            inFlight.current = false;
        }

    }, []);

    useEffect(() => {

        loadData();

        const interval = setInterval(
            loadData,
            30000
        );

        return () => clearInterval(interval);

    }, [loadData]);

    function onRefresh() {
        if (inFlight.current) return;
        setRefreshing(true);
        loadData();
    }

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator
                    size="large"
                    color="#0d9488"
                />

                <Text style={styles.subtitle}>
                    Conectando con SmartGrid...
                </Text>
            </View>
        );
    }

    const online =
        !error && cluster?.status === "ONLINE";

    const isMock =
        cluster?.spark_master === "MOCK";

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                />
            }
        >

            <Text style={styles.title}>
                SmartGrid Colima
            </Text>

            <Text style={styles.subtitle}>
                Monitoreo energético urbano
            </Text>

            <View style={[
                styles.status,
                {
                    backgroundColor: online
                        ? "#dcfce7"
                        : "#fee2e2"
                }
            ]}>
                <Text style={{
                    color: online
                        ? "#15803d"
                        : "#b91c1c",
                    fontWeight: "bold"
                }}>
                    {online
                        ? "● Sistema en línea"
                        : "● Conexión no disponible"}
                </Text>
            </View>

            {isMock && (
                <Text style={styles.mock}>
                    MODO SIMULACIÓN — API MOCK
                </Text>
            )}

            {error && (
                <Text style={styles.error}>
                    Error: {error}.
                    Verifica FastAPI y Tailscale.
                    Los datos anteriores pueden estar
                    desactualizados.
                </Text>
            )}

            {lastUpdate && (
                <Text style={styles.subtitle}>
                    Última actualización:{" "}
                    {lastUpdate.toLocaleTimeString()}
                </Text>
            )}

            {cluster && (
                <>
                    <StatusCard
                        label="Workers activos"
                        value={cluster.alive_workers}
                    />

                    <StatusCard
                        label="Núcleos reportados"
                        value={cluster.active_cores}
                    />

                    <StatusCard
                        label="Registros IoT"
                        value={Number(
                            cluster.cached_iot_records
                        ).toLocaleString("es-MX")}
                    />
                </>
            )}

            <Text style={styles.section}>
                Telemetría por zona
            </Text>

            {zones.map((zone) => (
                <ZoneCard
                    key={zone.zone}
                    zone={zone}
                />
            ))}

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f1f5f9"
    },
    content: {
        padding: 20,
        paddingBottom: 35
    },
    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center"
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#102c42"
    },
    subtitle: {
        color: "#64748b",
        fontSize: 14,
        marginVertical: 8
    },
    status: {
        padding: 14,
        borderRadius: 10,
        marginVertical: 10
    },
    mock: {
        backgroundColor: "#fef3c7",
        color: "#92400e",
        padding: 10,
        marginBottom: 10,
        borderRadius: 8,
        fontWeight: "bold"
    },
    section: {
        fontSize: 20,
        color: "#102c42",
        fontWeight: "bold",
        marginVertical: 15
    },
    error: {
        color: "#b91c1c",
        marginBottom: 12
    }
});
