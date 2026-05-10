import React, { type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { CallProvider } from "../../context/CallContext";
import { useTheme } from "../../theme/ThemeContext";
import LeftSidebar from "./LeftSidebar";

export const MainLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { colors } = useTheme();

  return (
    <CallProvider>
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <LeftSidebar />
        <View style={styles.main}>{children}</View>
      </View>
    </CallProvider>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: "row",
    height: "100%",
  },
  main: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
  },
});
