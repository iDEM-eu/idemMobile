import React from 'react';
import { StyleSheet, View} from 'react-native';

    const Divider = () => <View style={styles.dividerStyle} />
  
    export default Divider;

    const styles = StyleSheet.create({
        dividerStyle: {
            height: 1,
            width: '95%',
            alignSelf: 'center',
            justifyContent: 'center',
            backgroundColor: '#b0adac',
        },
    });
