import React, { useState } from "react";
import { View, TextInput, Button, StyleSheet } from "react-native";

export default function EditPublication({ publication, onSave, onCancel }) {
  const [titre, setTitre] = useState(publication.titre);
  const [contenu, setContenu] = useState(publication.contenu);

  const handleSave = () => {
    if (!titre.trim() || !contenu.trim()) return;
    onSave(publication.id, titre.trim(), contenu.trim());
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
      <View style={styles.row}>
        <View style={styles.buttonWrap}><Button title="Enregistrer" color="#1565C0" onPress={handleSave} /></View>
        <View style={styles.buttonWrap}><Button title="Annuler" color="#64748B" onPress={onCancel} /></View>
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
  row: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  buttonWrap: { flex: 1, borderRadius: 8, overflow: "hidden" }
});
