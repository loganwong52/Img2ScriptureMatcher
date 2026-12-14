# import the library that sends HTTP requests to local ollama server
# don't worry that ollama server is running on your non-.venv
import ollama

# Sends the text "In the beginning" to the embedding model
# It converts it to a vector.
# And returns a response object
response = ollama.embed(model='nomic-embed-text', input='In the beginning')

# Extract the 'embeddigs' field, which is a list of vectors
# Get the 1st vector
vector = response['embeddings'][0]

# Count how many numbers are in this vector
vector_length = len(vector)
print(f"Dimensions: {vector_length}")    # 768


# Prints the first 5 numbers of the vector
first_five_floats = vector[:5]
print(f"First 5 floats: {first_five_floats}")



###########################################################
# Why this matters: 
# each vector is a point in 768-dimensional space. 
# So there are 31103 verses,
# each verse will be embedded into a vector with 768 numbers


