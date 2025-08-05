function onlyDuplicates(str) {
  let result = '';
  for (let i = 0; i < str.length; i++) {
    let char = str[i];
    if (str.indexOf(char) !== str.lastIndexOf(char)) {
      result += char;
    }
  }
  return result;
}