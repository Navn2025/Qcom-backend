const {tool}=require('@langchain/core/tools');
const axios=require('axios');
const {z}=require('zod');


const searchProduct=tool(async ({query, token}) =>
{
    const response=await axios.get(`http://localhost:3001/api/products?q=${query}`,
        {
            headers: {Authorization: `Bearer ${token}`}
        });
    return JSON.stringify(response.data);
}, {
    name: "searchProduct",
    description: "Search for products in the e-commerce store based on query",
    schema: z.object({
        query: z.string().describe("Search query for products"),
    })
});

const addProductToCart=tool(async ({productId, quantity=1, token}) =>
{
    const response=await axios.post(`http://localhost:3002/api/cart/items`, {
        productId, quantity
    }, {
        headers: {Authorization: `Bearer ${token}`},
    });
    return JSON.stringify(response.data);
}, {
    name: "addProductToCart",
    description: "Add a product to the user's shopping cart",
    schema: z.object({
        productId: z.string().describe("ID of the product to add"),
        quantity: z.number().min(1).describe("Quantity of the product to add").default(1),
    })
});
module.exports={searchProduct, addProductToCart};