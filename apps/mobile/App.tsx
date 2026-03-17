import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const balances = [
  { currency: "NGN", amount: "2,450,000.00", trend: "+4.3%" },
  { currency: "USDT", amount: "1,420.80", trend: "+1.1%" },
  { currency: "BTC", amount: "0.08420000", trend: "-0.2%" }
];

const quickActions = [
  "Add money",
  "Bank transfer",
  "Send crypto",
  "Buy USDT"
];

const features = [
  {
    title: "Username pay",
    description: "Send money using a Nerra handle without typing bank details."
  },
  {
    title: "Instant conversion",
    description: "Convert NGN to BTC or USDT with a clear quote before execution."
  },
  {
    title: "Escrow vault",
    description: "Secure milestone-based payments for commerce and freelance deals."
  }
];

export default function App() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.heroCard}>
          <Text style={styles.badge}>Nerra Super App</Text>
          <Text style={styles.heroTitle}>Money rails for NGN and crypto, designed around trust.</Text>
          <Text style={styles.heroSubtitle}>
            Your retail wallet, conversion engine, escrow vault, and username payments in one place.
          </Text>
        </View>

        <View style={styles.balanceSection}>
          {balances.map((balance) => (
            <View key={balance.currency} style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>{balance.currency} wallet</Text>
              <Text style={styles.balanceAmount}>{balance.amount}</Text>
              <Text style={styles.balanceTrend}>{balance.trend} today</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity key={action} style={styles.actionButton} activeOpacity={0.85}>
                <Text style={styles.actionLabel}>{action}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Core services</Text>
          {features.map((feature) => (
            <View key={feature.title} style={styles.featureCard}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#09131F"
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
    backgroundColor: "#09131F"
  },
  heroCard: {
    borderRadius: 28,
    padding: 24,
    backgroundColor: "#10283E",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)"
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(20,181,111,0.14)",
    color: "#65D49D",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1
  },
  heroTitle: {
    marginTop: 18,
    color: "#F6F8FB",
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 38
  },
  heroSubtitle: {
    marginTop: 12,
    color: "#B5C3D3",
    fontSize: 15,
    lineHeight: 24
  },
  balanceSection: {
    marginTop: 22,
    gap: 14
  },
  balanceCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#F5F8FC"
  },
  balanceLabel: {
    color: "#314156",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1
  },
  balanceAmount: {
    marginTop: 10,
    color: "#0E1B2A",
    fontSize: 28,
    fontWeight: "700"
  },
  balanceTrend: {
    marginTop: 6,
    color: "#14B56F",
    fontSize: 14,
    fontWeight: "600"
  },
  section: {
    marginTop: 26
  },
  sectionTitle: {
    color: "#F6F8FB",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  actionButton: {
    width: "47%",
    minHeight: 84,
    padding: 16,
    borderRadius: 22,
    backgroundColor: "#183149",
    justifyContent: "flex-end"
  },
  actionLabel: {
    color: "#F6F8FB",
    fontSize: 16,
    fontWeight: "700"
  },
  featureCard: {
    borderRadius: 22,
    padding: 18,
    backgroundColor: "#122537",
    marginBottom: 12
  },
  featureTitle: {
    color: "#F6F8FB",
    fontSize: 16,
    fontWeight: "700"
  },
  featureDescription: {
    marginTop: 8,
    color: "#B5C3D3",
    fontSize: 14,
    lineHeight: 22
  }
});

