} catch (err) {
    console.error('Registration error:', err);

    const serverMessage =
        err.response?.data?.message || 'Registration failed. Please try again.';

    setError(serverMessage);
}
