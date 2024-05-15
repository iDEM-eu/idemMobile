import axios from 'axios';
export const translate = async (text, languageFrom, languageTo) => {

//7fa845ad3f5e3de535e1bddcc7d1aa339ed44653
    const options = {
    method: 'GET',
    url: 'https://nlp-translation.p.rapidapi.com/v1/translate',
    params: {text: text, to: languageTo, from: languageFrom},
    headers: {
        'X-RapidAPI-Key': '7fa845ad3f5e3de535e1bddcc7d1aa339ed44653',
        'X-RapidAPI-Host': 'nlp-translation.p.rapidapi.com'
    }
    };

    const response = await axios.request(options).catch(function (error) {
        console.error(error);
    });

    if (response.status !== 200) {
        console.log(response);
        throw new Error("Translate call failed. Response status: " + response.status);
    }

    return response.data;
}