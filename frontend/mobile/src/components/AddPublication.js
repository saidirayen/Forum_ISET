import React, { useState } from "react";
import { View, TextInput, Button, StyleSheet } from "react-native";

export default function AddPublication({ onAdd }) {
  const [titre, setTitre] = useState("");
  const [contenu, setContenu] = useState("");

  const handleSubmit = () => {
    if (!titre.trim() || !contenu.trim()) return;
    onAdd(titre.trim(), contenu.trim());
    setTitre("");
    setContenu("");
  };

  return (
    <View style={styles.form}>
      <TextInput
        style={styles.input}
        placeholder="Titre"
        placeholderTextColor="#64748B"
        value={titre}
        onChangeText={setTitre}
      />
      <TextInput
        style={[styles.input, styles.contentInput]}
        placeholder="Contenu"
        placeholderTextColor="#64748B"
        value={contenu}
        onChangeText={setContenu}
        multiline
      />
      <View style={styles.buttonWrap}>
        <Button title="Ajouter une publication" color="#1565C0" onPress={handleSubmit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 10, marginBottom: 12 },
  input: {
    minHeight: 44,
    borderColor: "#DCE6F1",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    color: "#1E293B"
  },
  contentInput: { minHeight: 72, textAlignVertical: "top" },
  buttonWrap: { borderRadius: 8, overflow: "hidden" }
});
