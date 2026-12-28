const fs = require('fs');
const swaggerDocs = require('./src/config/swagger.js');
const Converter = require('openapi-to-postmanv2');

const openapiData = JSON.stringify(swaggerDocs);

// First export the raw OpenAPI JSON for reference
fs.writeFileSync('openapi-spec.json', openapiData);

Converter.convert({ type: 'string', data: openapiData },
  {}, (err, conversionResult) => {
    if (!conversionResult.result) {
      console.error('Could not convert', conversionResult.reason);
    }
    else {
      fs.writeFileSync('postman_collection.json', JSON.stringify(conversionResult.output[0].data, null, 2));
      console.log('Postman collection exported to postman_collection.json');
    }
  }
);
