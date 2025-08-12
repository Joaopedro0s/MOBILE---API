import React, { Component } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  Image,
  ScrollView,
  Alert,
  Platform,
  Modal,
} from 'react-native';

class App extends Component {
  state = {
    recados: [],
    carregando: true,
    erro: null,
    formVisivel: false,
    autor: '',
    mensagem: '',
    filtro: 'data_desc',
    modalFiltroVisivel: false,
  };

  apiUrl = 'https://api-mural.onrender.com/recados';

  componentDidMount() {
    this.carregarRecados();
  }

  ordenarRecados = (lista, filtro) => {
    const copia = [...lista];
    switch (filtro) {
      case 'data_asc':
        copia.sort((a, b) => new Date(a.data_criacao) - new Date(b.data_criacao));
        break;
      case 'data_desc':
        copia.sort((a, b) => new Date(b.data_criacao) - new Date(a.data_criacao));
        break;
      case 'autor_asc':
        copia.sort((a, b) => (a.autor || '').localeCompare(b.autor || ''));
        break;
      case 'autor_desc':
        copia.sort((a, b) => (b.autor || '').localeCompare(a.autor || ''));
        break;
    }
    return copia;
  };

  carregarRecados = () => {
    this.setState({ carregando: true, erro: null });
    fetch(this.apiUrl)
      .then(response => {
        if (!response.ok) throw new Error(`Erro de rede! Status: ${response.status}`);
        return response.json();
      })
      .then(dados => {
        this.setState({ recados: dados || [], carregando: false });
      })
      .catch(error => {
        console.error('Erro no fetch GET:', error);
        this.setState({
          erro: 'Houve um erro ao carregar os recados. Tente novamente mais tarde.',
          recados: [],
          carregando: false,
        });
      });
  };

  publicarRecado = () => {
    const { autor, mensagem } = this.state;
    if (autor.trim() === '' || mensagem.trim() === '') {
      Alert.alert('Atenção', 'Por favor, preencha seu nome e a mensagem do recado.');
      return;
    }

    const novoRecado = { autor: autor.trim(), mensagem: mensagem.trim() };

    fetch(this.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novoRecado),
    })
      .then(response => {
        if (!response.ok) throw new Error(`Erro ao publicar recado! Status: ${response.status}`);
        return response.json();
      })
      .then(recadoCriado => {
        this.setState(prev => ({
          recados: [recadoCriado, ...prev.recados],
          autor: '',
          mensagem: '',
          formVisivel: false,
        }));
      })
      .catch(error => {
        console.error('Erro no fetch POST:', error);
        Alert.alert('Erro', 'Não foi possível publicar o recado. Tente novamente mais tarde.');
      });
  };

  renderRecado = ({ item }) => {
    const dataFormatada = item.data_criacao
      ? new Date(item.data_criacao).toLocaleString('pt-BR')
      : '';
    return (
      <View style={styles.recadoItem}>
        <Text style={styles.recadoAutor}>{item.autor}</Text>
        <Text style={styles.recadoMensagem}>{item.mensagem}</Text>
        <Text style={styles.recadoData}>Postado em: {dataFormatada}</Text>
      </View>
    );
  };

  render() {
    const { recados, carregando, erro, formVisivel, autor, mensagem, filtro, modalFiltroVisivel } = this.state;
    const recadosOrdenados = this.ordenarRecados(recados, filtro);

    const textoFiltro = {
      'data_desc': 'Data (mais recente)',
      'data_asc': 'Data (mais antiga)',
      'autor_asc': 'Autor (A-Z)',
      'autor_desc': 'Autor (Z-A)',
    }[filtro];

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mural de Recados</Text>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>orkut</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.sidebar}>
            <View style={styles.profileBox}>
              <Image
                source={{
                  uri: 'https://i.pinimg.com/originals/58/ac/2e/58ac2e722527319666603da8a7570f53.jpg',
                }}
                style={styles.profilePic}
                resizeMode="cover"
              />
              <Text style={styles.profileName}>Jaozin</Text>
              <Text style={styles.profileSince}>Membro desde: 2006</Text>
            </View>

            <View style={styles.menu}>
              <ScrollView>
                <Text style={styles.menuItem}>Perfil</Text>
                <Text style={styles.menuItem}>Amigos</Text>
                <Text style={styles.menuItem}>Comunidades</Text>
                <Text style={styles.menuItem}>Fotos</Text>
                <Text style={styles.menuItem}>Vídeos</Text>
                <Text style={[styles.menuItem, styles.menuItemActive]}>Recados</Text>
              </ScrollView>
            </View>
          </View>

          <View style={styles.main}>
            <View style={styles.muralHeader}>
              <Text style={styles.muralTitle}>
                Recados (<Text style={{ color: '#EE2560' }}>{recados.length}</Text>)
              </Text>

              <TouchableOpacity 
                style={styles.botaoFiltro}
                onPress={() => this.setState({ modalFiltroVisivel: true })}
                activeOpacity={0.7}
              >
                <Text style={styles.botaoFiltroTexto}>Filtrar: {textoFiltro}</Text>
              </TouchableOpacity>

              <Modal
                visible={modalFiltroVisivel}
                transparent={true}
                animationType="slide"
                onRequestClose={() => this.setState({ modalFiltroVisivel: false })}
              >
                <View style={styles.modalFundo}>
                  <View style={styles.modalContainer}>
                    <Text style={styles.modalTitulo}>Ordenar por:</Text>
                    
                    <TouchableOpacity 
                      style={[styles.opcaoFiltro, filtro === 'data_desc' && styles.opcaoFiltroAtiva]}
                      onPress={() => {
                        this.setState({ filtro: 'data_desc', modalFiltroVisivel: false });
                      }}
                    >
                      <Text style={[styles.opcaoFiltroTexto, filtro === 'data_desc' && styles.opcaoFiltroTextoAtivo]}>
                        Data (mais recente)
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.opcaoFiltro, filtro === 'data_asc' && styles.opcaoFiltroAtiva]}
                      onPress={() => {
                        this.setState({ filtro: 'data_asc', modalFiltroVisivel: false });
                      }}
                    >
                      <Text style={[styles.opcaoFiltroTexto, filtro === 'data_asc' && styles.opcaoFiltroTextoAtivo]}>
                        Data (mais antiga)
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.opcaoFiltro, filtro === 'autor_asc' && styles.opcaoFiltroAtiva]}
                      onPress={() => {
                        this.setState({ filtro: 'autor_asc', modalFiltroVisivel: false });
                      }}
                    >
                      <Text style={[styles.opcaoFiltroTexto, filtro === 'autor_asc' && styles.opcaoFiltroTextoAtivo]}>
                        Autor (A-Z)
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.opcaoFiltro, filtro === 'autor_desc' && styles.opcaoFiltroAtiva]}
                      onPress={() => {
                        this.setState({ filtro: 'autor_desc', modalFiltroVisivel: false });
                      }}
                    >
                      <Text style={[styles.opcaoFiltroTexto, filtro === 'autor_desc' && styles.opcaoFiltroTextoAtivo]}>
                        Autor (Z-A)
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={styles.botaoFecharFiltro}
                      onPress={() => this.setState({ modalFiltroVisivel: false })}
                    >
                      <Text style={styles.botaoFecharFiltroTexto}>Fechar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>

              <TouchableOpacity
                style={styles.addButton}
                onPress={() => this.setState({ formVisivel: !formVisivel })}
                activeOpacity={0.7}
              >
                <Text style={styles.addButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            {formVisivel && (
              <View style={styles.formRecado}>
                <TextInput
                  placeholder="Seu nome"
                  value={autor}
                  onChangeText={text => this.setState({ autor: text })}
                  style={styles.input}
                  maxLength={30}
                />
                <TextInput
                  placeholder="Escreva seu recado..."
                  value={mensagem}
                  onChangeText={text => this.setState({ mensagem: text })}
                  style={[styles.input, styles.textarea]}
                  multiline
                  maxLength={500}
                />
                <TouchableOpacity style={styles.orkutButton} onPress={this.publicarRecado}>
                  <Text style={styles.orkutButtonText}>Publicar Recado</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.listaContainer}>
              {carregando ? (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="small" color="#EE2560" />
                  <Text style={styles.loadingText}>Carregando recados...</Text>
                </View>
              ) : erro ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{erro}</Text>
                </View>
              ) : (
                <FlatList
                  data={recadosOrdenados}
                  keyExtractor={(item, index) => (item.id ? String(item.id) : String(index))}
                  renderItem={this.renderRecado}
                  contentContainerStyle={styles.muralList}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </View>
          </View>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f0f0' },
  header: {
    backgroundColor: '#EE2560',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: '#CC1A51',
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  logoBox: {},
  logoText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 20,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  content: { flex: 1, flexDirection: 'row', padding: 10, gap: 10 },
  sidebar: {
    width: 160,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d4d4d4',
    padding: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  profileBox: {
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#d4d4d4',
  },
  profilePic: {
    width: 100,
    height: 100,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#EE2560',
    backgroundColor: '#ddd',
  },
  profileName: { marginTop: 8, fontWeight: '700' },
  profileSince: { color: '#666' },
  menu: { marginTop: 12 },
  menuItem: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 6,
    borderRadius: 3,
    fontSize: 13,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  menuItemActive: {
    backgroundColor: '#EE2560',
    color: '#fff',
    fontWeight: '700',
    borderColor: '#CC1A51',
  },
  main: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d4d4d4',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
    padding: 12,
  },
  muralHeader: {
    borderBottomWidth: 2,
    borderBottomColor: '#d4d4d4',
    paddingBottom: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  muralTitle: { color: '#EE2560', fontSize: 18, fontWeight: '700' },
  botaoFiltro: {
    backgroundColor: '#EE2560',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#CC1A51',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  botaoFiltroTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '80%',
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#EE2560',
    marginBottom: 15,
    textAlign: 'center',
  },
  opcaoFiltro: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginBottom: 8,
    borderRadius: 5,
    backgroundColor: '#f5f5f5',
  },
  opcaoFiltroAtiva: {
    backgroundColor: '#EE2560',
  },
  opcaoFiltroTexto: {
    color: '#333',
    fontSize: 14,
  },
  opcaoFiltroTextoAtivo: {
    color: '#fff',
    fontWeight: 'bold',
  },
  botaoFecharFiltro: {
    marginTop: 15,
    padding: 10,
    alignItems: 'center',
  },
  botaoFecharFiltroTexto: {
    color: '#EE2560',
    fontWeight: 'bold',
  },
  addButton: {
    marginTop: 12,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EE2560',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#CC1A51',
    shadowOpacity: 0.8,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 32,
    lineHeight: 34,
    fontWeight: '700',
    marginBottom: 4,
  },
  formRecado: { marginVertical: 10, gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#d4d4d4',
    borderRadius: 4,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  textarea: { minHeight: 70, textAlignVertical: 'top' },
  orkutButton: {
    backgroundColor: '#EE2560',
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  orkutButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  listaContainer: { flex: 1 },
  loadingBox: { alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 8, color: '#777' },
  errorBox: { alignItems: 'center', padding: 20 },
  errorText: { color: '#d41c53' },
  muralList: { paddingBottom: 80 },
  recadoItem: {
    backgroundColor: '#FFF9E5',
    borderWidth: 1,
    borderColor: '#FFE4A2',
    borderRadius: 5,
    padding: 12,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  recadoAutor: { fontWeight: '700', color: '#EE2560', marginBottom: 6 },
  recadoMensagem: { fontSize: 13, color: '#333', lineHeight: 18 },
  recadoData: { fontSize: 11, color: '#777', textAlign: 'right', marginTop: 8 },
});

export default App;